package com.wodalu.planning;

import com.wodalu.box.BoxSettings;
import com.wodalu.box.BoxSettingsRepository;
import com.wodalu.planning.dto.AttendeeDto;
import com.wodalu.planning.dto.BookingDto;
import com.wodalu.planning.dto.ClassTemplateDto;
import com.wodalu.planning.dto.CreateSlotRequest;
import com.wodalu.planning.dto.MyBookingDto;
import com.wodalu.planning.dto.SaveClassTemplateRequest;
import com.wodalu.planning.dto.SlotDto;
import com.wodalu.planning.dto.UpdateSlotRequest;
import com.wodalu.user.AppUser;
import com.wodalu.user.AppUserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class PlanningService {

    private final ClassTemplateRepository classTemplateRepository;
    private final ClassSlotRepository classSlotRepository;
    private final BookingRepository bookingRepository;
    private final AppUserRepository appUserRepository;
    private final BoxSettingsRepository boxSettingsRepository;

    public PlanningService(ClassTemplateRepository classTemplateRepository, ClassSlotRepository classSlotRepository,
                            BookingRepository bookingRepository, AppUserRepository appUserRepository,
                            BoxSettingsRepository boxSettingsRepository) {
        this.classTemplateRepository = classTemplateRepository;
        this.classSlotRepository = classSlotRepository;
        this.bookingRepository = bookingRepository;
        this.appUserRepository = appUserRepository;
        this.boxSettingsRepository = boxSettingsRepository;
    }

    // --- Modèles récurrents ---

    public List<ClassTemplateDto> listTemplates() {
        return classTemplateRepository.findAllByOrderByDayOfWeekAscStartTimeAsc().stream()
                .map(ClassTemplateDto::from)
                .toList();
    }

    @Transactional
    public ClassTemplateDto createTemplate(SaveClassTemplateRequest request) {
        ClassTemplate template = new ClassTemplate(request.dayOfWeek(), request.startTime(),
                request.durationMinutes(), request.capacity(), request.title(), request.type());
        template.setActive(request.active());
        template.setCoachName(request.coachName());
        return ClassTemplateDto.from(classTemplateRepository.save(template));
    }

    @Transactional
    public ClassTemplateDto updateTemplate(Long id, SaveClassTemplateRequest request) {
        ClassTemplate template = classTemplateRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Modèle introuvable"));
        template.setDayOfWeek(request.dayOfWeek());
        template.setStartTime(request.startTime());
        template.setDurationMinutes(request.durationMinutes());
        template.setCapacity(request.capacity());
        template.setTitle(request.title());
        template.setType(request.type());
        template.setActive(request.active());
        template.setCoachName(request.coachName());
        return ClassTemplateDto.from(template);
    }

    @Transactional
    public void deleteTemplate(Long id) {
        if (!classTemplateRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Modèle introuvable");
        }
        if (classSlotRepository.existsByTemplateId(id)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Ce modèle a déjà généré des créneaux, désactivez-le plutôt que de le supprimer");
        }
        classTemplateRepository.deleteById(id);
    }

    // --- Génération et gestion des créneaux ---

    @Transactional
    public List<SlotDto> generateSlots(LocalDate from, LocalDate to) {
        List<ClassTemplate> templates = classTemplateRepository.findAllByActiveTrueOrderByDayOfWeekAscStartTimeAsc();
        List<ClassSlot> created = from.datesUntil(to.plusDays(1))
                .flatMap(date -> templates.stream()
                        .filter(template -> template.getDayOfWeek() == date.getDayOfWeek().getValue())
                        .filter(template -> classSlotRepository.findByDateAndStartTime(date, template.getStartTime()).isEmpty())
                        .map(template -> classSlotRepository.save(new ClassSlot(date, template.getStartTime(),
                                template.getDurationMinutes(), template.getCapacity(), template.getTitle(),
                                template.getType(), template))))
                .toList();
        return created.stream().map(slot -> toSlotDto(slot, null)).toList();
    }

    @Transactional
    public SlotDto createSlot(CreateSlotRequest request) {
        if (classSlotRepository.findByDateAndStartTime(request.date(), request.startTime()).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Un créneau existe déjà à cette date et heure");
        }
        ClassSlot slot = new ClassSlot(request.date(), request.startTime(), request.durationMinutes(),
                request.capacity(), request.title(), request.type(), null);
        slot.setCoachName(request.coachName());
        return toSlotDto(classSlotRepository.save(slot), null);
    }

    @Transactional
    public SlotDto updateSlot(Long slotId, UpdateSlotRequest request) {
        ClassSlot slot = getSlotOrThrow(slotId);
        slot.setDurationMinutes(request.durationMinutes());
        slot.setCapacity(request.capacity());
        slot.setTitle(request.title());
        slot.setType(request.type());
        slot.setCoachName(request.coachName());
        return toSlotDto(slot, null);
    }

    @Transactional
    public SlotDto cancelSlot(Long slotId) {
        ClassSlot slot = getSlotOrThrow(slotId);
        slot.setCancelled(true);
        bookingRepository.findAllBySlot_IdInAndStatusNot(List.of(slotId), BookingStatus.CANCELLED)
                .forEach(Booking::cancel);
        return toSlotDto(slot, null);
    }

    @Transactional(readOnly = true)
    public List<SlotDto> listSlots(LocalDate from, LocalDate to, Long currentUserId) {
        List<ClassSlot> slots = classSlotRepository.findAllByDateBetweenOrderByDateAscStartTimeAsc(from, to);
        List<Long> slotIds = slots.stream().map(ClassSlot::getId).toList();
        Map<Long, List<Booking>> bookingsBySlot = bookingRepository
                .findAllBySlot_IdInAndStatusNot(slotIds, BookingStatus.CANCELLED).stream()
                .collect(Collectors.groupingBy(booking -> booking.getSlot().getId()));
        return slots.stream()
                .map(slot -> toSlotDto(slot, bookingsBySlot.getOrDefault(slot.getId(), List.of()), currentUserId))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<MyBookingDto> myBookings(Long userId) {
        List<Booking> bookings = bookingRepository
                .findAllByUser_IdAndStatusNotOrderByCreatedAtDesc(userId, BookingStatus.CANCELLED);
        List<Long> slotIds = bookings.stream().map(booking -> booking.getSlot().getId()).distinct().toList();
        Map<Long, List<AttendeeDto>> attendeesBySlot = bookingRepository
                .findAllBySlot_IdInAndStatusNot(slotIds, BookingStatus.CANCELLED).stream()
                .filter(booking -> booking.getStatus() == BookingStatus.BOOKED)
                .collect(Collectors.groupingBy(booking -> booking.getSlot().getId(),
                        Collectors.mapping(AttendeeDto::from, Collectors.toList())));
        return bookings.stream()
                .map(booking -> MyBookingDto.from(booking,
                        attendeesBySlot.getOrDefault(booking.getSlot().getId(), List.of())))
                .toList();
    }

    // --- Réservation ---

    @Transactional
    public BookingDto book(Long slotId, Long userId) {
        ClassSlot slot = classSlotRepository.findWithLockById(slotId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Créneau introuvable"));
        if (slot.isCancelled()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ce créneau est annulé");
        }
        BoxSettings settings = boxSettings();
        ZoneId zone = ZoneId.of(settings.getTimezone());
        if (slotStart(slot, zone).isBefore(Instant.now())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ce créneau est déjà passé");
        }
        if (slot.getDate().isAfter(LocalDate.now(zone).plusDays(settings.getBookingOpenDays()))) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Réservation pas encore ouverte pour ce créneau");
        }
        if (bookingRepository.findBySlot_IdAndUser_IdAndStatusNot(slotId, userId, BookingStatus.CANCELLED).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Déjà inscrit ou en liste d'attente pour ce créneau");
        }

        AppUser user = appUserRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilisateur introuvable"));

        long bookedCount = bookingRepository.countBySlot_IdAndStatus(slotId, BookingStatus.BOOKED);
        Booking booking;
        if (bookedCount < slot.getCapacity()) {
            booking = new Booking(slot, user, BookingStatus.BOOKED, null);
        } else if (settings.isWaitlistEnabled()) {
            long waitlisted = bookingRepository.countBySlot_IdAndStatus(slotId, BookingStatus.WAITLISTED);
            booking = new Booking(slot, user, BookingStatus.WAITLISTED, (int) waitlisted + 1);
        } else {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ce créneau est complet");
        }
        return BookingDto.from(bookingRepository.save(booking));
    }

    @Transactional
    public BookingDto addGuest(Long slotId, String firstName, String lastName) {
        ClassSlot slot = classSlotRepository.findWithLockById(slotId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Créneau introuvable"));
        if (slot.isCancelled()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ce créneau est annulé");
        }

        List<Booking> active = bookingRepository
                .findAllBySlot_IdInAndStatusNot(List.of(slotId), BookingStatus.CANCELLED);
        boolean duplicate = active.stream()
                .anyMatch(b -> b.isGuest() && b.getGuestFirstName().equalsIgnoreCase(firstName)
                        && b.getGuestLastName().equalsIgnoreCase(lastName));
        if (duplicate) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Cet invité est déjà inscrit à ce créneau");
        }

        long bookedCount = active.stream().filter(b -> b.getStatus() == BookingStatus.BOOKED).count();
        if (bookedCount >= slot.getCapacity()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Créneau complet");
        }

        Booking booking = Booking.forGuest(slot, firstName, lastName, BookingStatus.BOOKED, null);
        return BookingDto.from(bookingRepository.save(booking));
    }

    @Transactional
    public void removeGuest(Long slotId, Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Réservation introuvable"));
        if (!booking.isGuest() || !booking.getSlot().getId().equals(slotId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Invité introuvable pour ce créneau");
        }
        boolean wasBooked = booking.getStatus() == BookingStatus.BOOKED;
        booking.cancel();
        if (wasBooked) {
            bookingRepository.findFirstBySlot_IdAndStatusOrderByWaitlistRankAsc(slotId, BookingStatus.WAITLISTED)
                    .ifPresent(promoted -> {
                        promoted.setStatus(BookingStatus.BOOKED);
                        promoted.setWaitlistRank(null);
                    });
        }
        reRankWaitlist(slotId);
    }

    @Transactional
    public void cancelBooking(Long slotId, Long userId) {
        ClassSlot slot = classSlotRepository.findWithLockById(slotId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Créneau introuvable"));
        Booking booking = bookingRepository.findBySlot_IdAndUser_IdAndStatusNot(slotId, userId, BookingStatus.CANCELLED)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Pas de réservation pour ce créneau"));

        if (booking.getStatus() == BookingStatus.BOOKED) {
            BoxSettings settings = boxSettings();
            Instant deadline = slotStart(slot, ZoneId.of(settings.getTimezone()))
                    .minus(Duration.ofHours(settings.getCancellationHours()));
            if (Instant.now().isAfter(deadline)) {
                throw new ResponseStatusException(HttpStatus.CONFLICT,
                        "Délai d'annulation dépassé (" + settings.getCancellationHours() + "h avant le créneau)");
            }
        }

        boolean wasBooked = booking.getStatus() == BookingStatus.BOOKED;
        booking.cancel();

        if (wasBooked) {
            bookingRepository.findFirstBySlot_IdAndStatusOrderByWaitlistRankAsc(slotId, BookingStatus.WAITLISTED)
                    .ifPresent(promoted -> {
                        promoted.setStatus(BookingStatus.BOOKED);
                        promoted.setWaitlistRank(null);
                    });
        }
        reRankWaitlist(slotId);
    }

    private void reRankWaitlist(Long slotId) {
        List<Booking> waitlist = bookingRepository
                .findAllBySlot_IdAndStatusOrderByWaitlistRankAsc(slotId, BookingStatus.WAITLISTED);
        int rank = 1;
        for (Booking entry : waitlist) {
            entry.setWaitlistRank(rank++);
        }
    }

    private ClassSlot getSlotOrThrow(Long slotId) {
        return classSlotRepository.findById(slotId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Créneau introuvable"));
    }

    private BoxSettings boxSettings() {
        return boxSettingsRepository.findById((short) 1)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR,
                        "Réglages de la box manquants"));
    }

    private Instant slotStart(ClassSlot slot, ZoneId zone) {
        return LocalDateTime.of(slot.getDate(), slot.getStartTime()).atZone(zone).toInstant();
    }

    private SlotDto toSlotDto(ClassSlot slot, Long currentUserId) {
        List<Booking> bookings = bookingRepository
                .findAllBySlot_IdInAndStatusNot(List.of(slot.getId()), BookingStatus.CANCELLED);
        return toSlotDto(slot, bookings, currentUserId);
    }

    private SlotDto toSlotDto(ClassSlot slot, List<Booking> bookings, Long currentUserId) {
        List<Booking> booked = bookings.stream()
                .filter(b -> b.getStatus() == BookingStatus.BOOKED)
                .sorted(Comparator.comparing(Booking::getCreatedAt))
                .toList();
        List<Booking> waitlisted = bookings.stream()
                .filter(b -> b.getStatus() == BookingStatus.WAITLISTED)
                .sorted(Comparator.comparing(Booking::getWaitlistRank))
                .toList();

        Optional<Booking> mine = bookings.stream()
                .filter(b -> !b.isGuest() && b.getUser().getId().equals(currentUserId))
                .findFirst();

        List<AttendeeDto> attendees = booked.stream().map(AttendeeDto::from).toList();

        return new SlotDto(slot.getId(), slot.getDate(), slot.getStartTime(), slot.getDurationMinutes(),
                slot.getCapacity(), slot.getTitle(), slot.getType(), slot.getCoachName(), slot.isCancelled(),
                booked.size(), waitlisted.size(), mine.map(Booking::getStatus).orElse(null),
                mine.map(Booking::getWaitlistRank).orElse(null), attendees);
    }

    @Transactional(readOnly = true)
    public SlotDto getSlot(Long slotId, Long currentUserId) {
        ClassSlot slot = getSlotOrThrow(slotId);
        return toSlotDto(slot, currentUserId);
    }
}
