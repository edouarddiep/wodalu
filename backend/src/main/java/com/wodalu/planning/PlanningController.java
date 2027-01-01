package com.wodalu.planning;

import com.wodalu.planning.dto.AddGuestRequest;
import com.wodalu.planning.dto.BookingDto;
import com.wodalu.planning.dto.CreateSlotRequest;
import com.wodalu.planning.dto.MyBookingDto;
import com.wodalu.planning.dto.SlotDto;
import com.wodalu.planning.dto.UpdateSlotRequest;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/planning/slots")
public class PlanningController {

    private final PlanningService planningService;

    public PlanningController(PlanningService planningService) {
        this.planningService = planningService;
    }

    @GetMapping
    public List<SlotDto> list(@RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
                               @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
                               Authentication authentication) {
        return planningService.listSlots(from, to, Long.valueOf(authentication.getName()));
    }

    @GetMapping("/me")
    public List<MyBookingDto> myBookings(Authentication authentication) {
        return planningService.myBookings(Long.valueOf(authentication.getName()));
    }

    @GetMapping("/{id}")
    public SlotDto get(@PathVariable Long id, Authentication authentication) {
        return planningService.getSlot(id, Long.valueOf(authentication.getName()));
    }

    @PostMapping("/generate")
    @PreAuthorize("hasAnyRole('ADMIN', 'COACH')")
    public List<SlotDto> generate(@RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
                                   @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        return planningService.generateSlots(from, to);
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'COACH')")
    public SlotDto create(@Valid @RequestBody CreateSlotRequest request) {
        return planningService.createSlot(request);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'COACH')")
    public SlotDto update(@PathVariable Long id, @Valid @RequestBody UpdateSlotRequest request) {
        return planningService.updateSlot(id, request);
    }

    @PostMapping("/{id}/cancel")
    @PreAuthorize("hasAnyRole('ADMIN', 'COACH')")
    public SlotDto cancelSlot(@PathVariable Long id) {
        return planningService.cancelSlot(id);
    }

    @PostMapping("/{id}/book")
    public BookingDto book(@PathVariable Long id, Authentication authentication) {
        return planningService.book(id, Long.valueOf(authentication.getName()));
    }

    @DeleteMapping("/{id}/book")
    public void cancelBooking(@PathVariable Long id, Authentication authentication) {
        planningService.cancelBooking(id, Long.valueOf(authentication.getName()));
    }

    @PostMapping("/{id}/book-member/{userId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'COACH')")
    public BookingDto bookMember(@PathVariable Long id, @PathVariable Long userId) {
        return planningService.book(id, userId);
    }

    @DeleteMapping("/{id}/book-member/{userId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'COACH')")
    public void cancelMemberBooking(@PathVariable Long id, @PathVariable Long userId) {
        planningService.cancelBooking(id, userId);
    }

    @PostMapping("/{id}/guests")
    @PreAuthorize("hasAnyRole('ADMIN', 'COACH')")
    public BookingDto addGuest(@PathVariable Long id, @Valid @RequestBody AddGuestRequest request) {
        return planningService.addGuest(id, request.firstName(), request.lastName());
    }

    @DeleteMapping("/{id}/guests/{bookingId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'COACH')")
    public void removeGuest(@PathVariable Long id, @PathVariable Long bookingId) {
        planningService.removeGuest(id, bookingId);
    }
}
