package com.wodalu.program;

import com.wodalu.program.dto.DayStatusDto;
import com.wodalu.program.dto.ProgramDayDto;
import com.wodalu.program.dto.SaveProgramDayRequest;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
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
@RequestMapping("/api/program-days")
public class ProgramDayController {

    private final ProgramDayService programDayService;

    public ProgramDayController(ProgramDayService programDayService) {
        this.programDayService = programDayService;
    }

    @GetMapping("/week-status")
    public List<DayStatusDto> weekStatus(@RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
                                          @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
                                          Authentication authentication) {
        return programDayService.weekStatus(from, to, Long.valueOf(authentication.getName()));
    }

    @GetMapping("/{date}")
    public ProgramDayDto get(@PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
                              Authentication authentication) {
        return programDayService.getDto(date, isCoachOrAdmin(authentication));
    }

    @PutMapping("/{date}")
    @PreAuthorize("hasAnyRole('ADMIN', 'COACH')")
    public ProgramDayDto save(@PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
                               @Valid @RequestBody SaveProgramDayRequest request) {
        return programDayService.save(date, request);
    }

    @PostMapping("/{date}/publish")
    @PreAuthorize("hasAnyRole('ADMIN', 'COACH')")
    public ProgramDayDto publish(@PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return programDayService.publish(date);
    }

    @PostMapping("/duplicate-day")
    @PreAuthorize("hasAnyRole('ADMIN', 'COACH')")
    public ProgramDayDto duplicateDay(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate source,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate target) {
        return programDayService.duplicateDay(source, target);
    }

    @PostMapping("/duplicate-week")
    @PreAuthorize("hasAnyRole('ADMIN', 'COACH')")
    public List<ProgramDayDto> duplicateWeek(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate sourceWeekStart,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate targetWeekStart) {
        return programDayService.duplicateWeek(sourceWeekStart, targetWeekStart);
    }

    private boolean isCoachOrAdmin(Authentication authentication) {
        return authentication.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .anyMatch(role -> role.equals("ROLE_ADMIN") || role.equals("ROLE_COACH"));
    }
}
