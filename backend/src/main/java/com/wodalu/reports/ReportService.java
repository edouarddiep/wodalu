package com.wodalu.reports;

import com.wodalu.planning.BookingRepository;
import com.wodalu.planning.BookingStatus;
import com.wodalu.planning.ClassSlot;
import com.wodalu.planning.ClassSlotRepository;
import com.wodalu.planning.ClassType;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * Rapports admin §5.20 : classes annulées exclues, invités inclus (un
 * booking invité compte comme une place réservée), aucun taux de présence
 * inféré — uniquement places réservées/capacité.
 */
@Service
public class ReportService {

    private final ClassSlotRepository classSlotRepository;
    private final BookingRepository bookingRepository;

    public ReportService(ClassSlotRepository classSlotRepository, BookingRepository bookingRepository) {
        this.classSlotRepository = classSlotRepository;
        this.bookingRepository = bookingRepository;
    }

    @Transactional(readOnly = true)
    public WeeklyReportDto weeklyReport(LocalDate from, LocalDate to, ClassType typeFilter) {
        List<ClassSlot> slots = classSlotRepository.findAllByDateBetweenOrderByDateAscStartTimeAsc(from, to).stream()
                .filter(slot -> !slot.isCancelled())
                .filter(slot -> typeFilter == null || slot.getType() == typeFilter)
                .toList();

        List<Long> slotIds = slots.stream().map(ClassSlot::getId).toList();
        Map<Long, Long> bookedBySlot = bookingRepository.findAllBySlot_IdInAndStatusNot(slotIds, BookingStatus.CANCELLED)
                .stream()
                .filter(booking -> booking.getStatus() == BookingStatus.BOOKED)
                .collect(Collectors.groupingBy(booking -> booking.getSlot().getId(), Collectors.counting()));

        List<ClassReportDto> classes = slots.stream()
                .map(slot -> toClassReport(slot, bookedBySlot.getOrDefault(slot.getId(), 0L).intValue()))
                .toList();

        int totalCapacity = classes.stream().mapToInt(ClassReportDto::capacity).sum();
        int totalBooked = classes.stream().mapToInt(ClassReportDto::bookedCount).sum();
        double occupancyPercent = totalCapacity == 0 ? 0.0 : (totalBooked * 100.0) / totalCapacity;
        int fullClasses = (int) classes.stream().filter(c -> c.free() <= 0).count();

        return new WeeklyReportDto(classes.size(), totalBooked, totalCapacity, occupancyPercent, fullClasses, classes);
    }

    private ClassReportDto toClassReport(ClassSlot slot, int bookedCount) {
        int free = Math.max(0, slot.getCapacity() - bookedCount);
        double occupancyPercent = slot.getCapacity() == 0 ? 0.0 : (bookedCount * 100.0) / slot.getCapacity();
        return new ClassReportDto(slot.getId(), slot.getDate(), slot.getTitle(), slot.getType(), slot.getStartTime(),
                slot.getCoachName(), bookedCount, slot.getCapacity(), free, occupancyPercent);
    }
}
