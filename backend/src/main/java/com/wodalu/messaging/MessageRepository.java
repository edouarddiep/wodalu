package com.wodalu.messaging;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface MessageRepository extends JpaRepository<Message, Long> {

    List<Message> findAllByConversation_IdOrderByCreatedAtAsc(Long conversationId);

    List<Message> findAllByConversation_IdAndReadAtIsNull(Long conversationId);

    Optional<Message> findTopByConversation_IdOrderByCreatedAtDesc(Long conversationId);

    long countByConversation_IdAndSender_IdAndReadAtIsNull(Long conversationId, Long senderId);
}
