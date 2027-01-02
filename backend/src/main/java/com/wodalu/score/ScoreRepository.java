package com.wodalu.score;

import com.wodalu.user.AppUser;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface ScoreRepository extends JpaRepository<Score, Long> {

    Page<Score> findAllByOrderByIdDesc(Pageable pageable);

    Page<Score> findAllByUser_IdNotInOrderByIdDesc(Collection<Long> blockedUserIds, Pageable pageable);

    Optional<Score> findByBlockIdAndUser(Long blockId, AppUser user);

    @Query("select s from Score s where s.block.id = :blockId order by s.sortValue desc")
    List<Score> findAllByBlockIdOrderBySortValueDesc(@Param("blockId") Long blockId);

    @Query("select s from Score s where s.benchmark.id = :benchmarkId order by s.sortValue desc")
    List<Score> findAllByBenchmarkIdOrderBySortValueDesc(@Param("benchmarkId") Long benchmarkId);

    List<Score> findAllByUserOrderByPerformedOnDesc(AppUser user);

    @Query("select s from Score s where s.benchmark.id = :benchmarkId and s.user = :user order by s.performedOn desc")
    List<Score> findAllByBenchmarkIdAndUserOrderByPerformedOnDesc(@Param("benchmarkId") Long benchmarkId,
                                                                   @Param("user") AppUser user);

    boolean existsByBlock_ProgramDay_Id(Long programDayId);

    boolean existsByBlock_ProgramDay_IdAndUser_Id(Long programDayId, Long userId);

    List<Score> findAllByUser_IdAndBenchmarkIsNotNullOrderByPerformedOnDesc(Long userId);

    List<Score> findAllByUser_IdAndCustomTitleIsNotNullOrderByPerformedOnDesc(Long userId);

    Optional<Score> findByBenchmark_IdAndUserAndPerformedOn(Long benchmarkId, AppUser user, LocalDate performedOn);

    Optional<Score> findByCustomTitleAndUserAndPerformedOn(String customTitle, AppUser user, LocalDate performedOn);
}
