package com.wodalu.messaging;

import com.wodalu.messaging.dto.ConversationSummaryDto;
import com.wodalu.messaging.dto.MessageDto;
import com.wodalu.messaging.dto.SendMessageRequest;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/messages")
public class MessageController {

    private final MessagingService messagingService;

    public MessageController(MessagingService messagingService) {
        this.messagingService = messagingService;
    }

    @GetMapping("/me")
    public List<MessageDto> myThread(Authentication authentication) {
        return messagingService.threadForMember(Long.valueOf(authentication.getName()));
    }

    @PostMapping("/me")
    public MessageDto sendAsMember(@Valid @RequestBody SendMessageRequest request, Authentication authentication) {
        return messagingService.sendAsMember(Long.valueOf(authentication.getName()), request.body());
    }

    @GetMapping("/conversations")
    @PreAuthorize("hasAnyRole('ADMIN', 'COACH')")
    public List<ConversationSummaryDto> inbox() {
        return messagingService.inbox();
    }

    @GetMapping("/conversations/{memberId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'COACH')")
    public List<MessageDto> threadWithMember(@PathVariable Long memberId) {
        return messagingService.threadForStaff(memberId);
    }

    @PostMapping("/conversations/{memberId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'COACH')")
    public MessageDto replyToMember(@PathVariable Long memberId, @Valid @RequestBody SendMessageRequest request,
                                     Authentication authentication) {
        return messagingService.sendAsStaff(memberId, Long.valueOf(authentication.getName()), request.body());
    }
}
