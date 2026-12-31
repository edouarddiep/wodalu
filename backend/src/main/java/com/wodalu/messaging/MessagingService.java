package com.wodalu.messaging;

import com.wodalu.messaging.dto.ConversationSummaryDto;
import com.wodalu.messaging.dto.MessageDto;
import com.wodalu.user.AppUser;
import com.wodalu.user.AppUserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.function.Predicate;

/**
 * Une seule conversation par membre avec le owner (coach/admin) : jamais de
 * messagerie entre membres.
 */
@Service
public class MessagingService {

    private final AppUserRepository appUserRepository;
    private final ConversationRepository conversationRepository;
    private final MessageRepository messageRepository;

    public MessagingService(AppUserRepository appUserRepository, ConversationRepository conversationRepository,
                             MessageRepository messageRepository) {
        this.appUserRepository = appUserRepository;
        this.conversationRepository = conversationRepository;
        this.messageRepository = messageRepository;
    }

    @Transactional
    public List<MessageDto> threadForMember(Long memberId) {
        Conversation conversation = getOrCreateConversation(memberId);
        markReadBySender(conversation, senderId -> !senderId.equals(memberId));
        return messages(conversation);
    }

    @Transactional
    public MessageDto sendAsMember(Long memberId, String body) {
        return send(getOrCreateConversation(memberId), memberId, body);
    }

    @Transactional
    public List<MessageDto> threadForStaff(Long memberId) {
        Conversation conversation = getOrCreateConversation(memberId);
        markReadBySender(conversation, senderId -> senderId.equals(memberId));
        return messages(conversation);
    }

    @Transactional
    public MessageDto sendAsStaff(Long memberId, Long staffUserId, String body) {
        return send(getOrCreateConversation(memberId), staffUserId, body);
    }

    @Transactional(readOnly = true)
    public List<ConversationSummaryDto> inbox() {
        return conversationRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(this::toSummary)
                .toList();
    }

    private List<MessageDto> messages(Conversation conversation) {
        return messageRepository.findAllByConversation_IdOrderByCreatedAtAsc(conversation.getId()).stream()
                .map(MessageDto::from)
                .toList();
    }

    private ConversationSummaryDto toSummary(Conversation conversation) {
        AppUser member = conversation.getMember();
        Message last = messageRepository.findTopByConversation_IdOrderByCreatedAtDesc(conversation.getId())
                .orElse(null);
        long unread = messageRepository.countByConversation_IdAndSender_IdAndReadAtIsNull(conversation.getId(),
                member.getId());
        return new ConversationSummaryDto(member.getId(), member.getDisplayName(), member.getAvatarUrl(),
                last != null ? last.getBody() : null,
                last != null ? last.getCreatedAt() : conversation.getCreatedAt(), unread);
    }

    private Conversation getOrCreateConversation(Long memberId) {
        return conversationRepository.findByMember_Id(memberId).orElseGet(() -> {
            AppUser member = appUserRepository.findById(memberId)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilisateur introuvable"));
            return conversationRepository.save(new Conversation(member));
        });
    }

    private MessageDto send(Conversation conversation, Long senderId, String body) {
        AppUser sender = appUserRepository.findById(senderId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilisateur introuvable"));
        return MessageDto.from(messageRepository.save(new Message(conversation, sender, body)));
    }

    private void markReadBySender(Conversation conversation, Predicate<Long> senderMatches) {
        messageRepository.findAllByConversation_IdAndReadAtIsNull(conversation.getId()).stream()
                .filter(m -> senderMatches.test(m.getSender().getId()))
                .forEach(Message::markRead);
    }
}
