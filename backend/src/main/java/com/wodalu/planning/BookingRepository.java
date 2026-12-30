package com.wodalu.planning;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    Optional<Booking> findBySlot_IdAndUser_IdAndStatusNot(Long slotId, Long userId, BookingStatus status);

    long countBySlot_IdAndStatus(Long slotId, BookingStatus status);

    List<Booking> findAllBySlot_IdInAndStatusNot(List<Long> slotIds, BookingStatus status);

    List<Booking> findAllBySlot_IdAndStatusOrderByWaitlistRankAsc(Long slotId, BookingStatus status);

    Optional<Booking> findFirstBySlot_IdAndStatusOrderByWaitlistRankAsc(Long slotId, BookingStatus status);

    List<Booking> findAllByUser_IdAndStatusNotOrderByCreatedAtDesc(Long userId, BookingStatus status);
}
