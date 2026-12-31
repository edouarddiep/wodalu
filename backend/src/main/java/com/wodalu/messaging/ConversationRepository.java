package com.wodalu.messaging;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ConversationRepository extends JpaRepository<Conversation, Long> {

    Optional<Conversation> findByMember_Id(Long memberId);

    List<Conversation> findAllByOrderByCreatedAtDesc();
}
