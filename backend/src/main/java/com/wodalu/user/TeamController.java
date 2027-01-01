package com.wodalu.user;

import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/team")
@PreAuthorize("hasRole('ADMIN')")
public class TeamController {

    private final TeamService teamService;

    public TeamController(TeamService teamService) {
        this.teamService = teamService;
    }

    @PatchMapping("/{userId}/role")
    public MemberDto changeRole(@PathVariable Long userId, @Valid @RequestBody ChangeRoleRequest request,
                                 Authentication authentication) {
        return teamService.changeRole(userId, request.role(), Long.valueOf(authentication.getName()));
    }
}
