package com.wodalu.billing;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface SubscriptionRepository extends JpaRepository<Subscription, Long> {

    List<Subscription> findAllByUser_IdOrderByStartDateDesc(Long userId);

    @Query("select max(s.endDate) from Subscription s where s.user.id = :userId")
    Optional<LocalDate> findLatestEndDate(Long userId);

    @Query("select count(distinct s.user.id) from Subscription s where s.startDate <= :today and s.endDate >= :today")
    long countActiveMembers(@Param("today") LocalDate today);

    @Query("select count(distinct s.user.id) from Subscription s where s.endDate between :from and :to")
    long countMembersExpiringBetween(@Param("from") LocalDate from, @Param("to") LocalDate to);
}
