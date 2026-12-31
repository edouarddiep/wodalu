package com.wodalu.billing;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface SubscriptionRepository extends JpaRepository<Subscription, Long> {

    List<Subscription> findAllByUser_IdOrderByStartDateDesc(Long userId);

    @Query("select max(s.endDate) from Subscription s where s.user.id = :userId")
    Optional<LocalDate> findLatestEndDate(Long userId);
}
