package com.questionpro.repository;

import com.questionpro.model.WeeklyTest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;
import java.util.List;

@Repository
public interface WeeklyTestRepository extends JpaRepository<WeeklyTest, Long> {
    Optional<WeeklyTest> findFirstByActiveTrueOrderByCreatedAtDesc();
    List<WeeklyTest> findAllByOrderByCreatedAtDesc();
}
