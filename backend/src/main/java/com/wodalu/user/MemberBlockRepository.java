package com.wodalu.user;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MemberBlockRepository extends JpaRepository<MemberBlock, Long> {

    boolean existsByBlocker_IdAndBlocked_Id(Long blockerId, Long blockedId);

    void deleteByBlocker_IdAndBlocked_Id(Long blockerId, Long blockedId);

    List<MemberBlock> findAllByBlocker_Id(Long blockerId);
}
