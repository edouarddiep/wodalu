package com.wodalu.movement;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface MovementRepository extends JpaRepository<Movement, Long> {

    boolean existsByNameIgnoreCase(String name);

    @Override
    @EntityGraph(attributePaths = "aliases")
    Optional<Movement> findById(Long id);

    @EntityGraph(attributePaths = "aliases")
    @Query("select m from Movement m order by m.name")
    Page<Movement> findAllWithAliases(Pageable pageable);

    @EntityGraph(attributePaths = "aliases")
    @Query("""
            select distinct m from Movement m left join m.aliases a
            where lower(m.name) like lower(concat('%', :search, '%'))
               or lower(a.alias) like lower(concat('%', :search, '%'))
            order by m.name
            """)
    Page<Movement> search(@Param("search") String search, Pageable pageable);

    @Query("""
            select m from Movement m left join m.aliases a
            where lower(m.name) = lower(:name) or lower(a.alias) = lower(:name)
            """)
    Optional<Movement> findByNameOrAlias(@Param("name") String name);
}
