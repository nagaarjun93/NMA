package com.questionpro.repository;

import com.questionpro.model.Result;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ResultRepository extends JpaRepository<Result, Long> {
    
    // Retrieves top scoring results for the student leaderboard
    List<Result> findTop10ByOrderByScoreDesc();

    // Retrieves all results for a specific student
    List<Result> findByStudentId(Long studentId);

    // Retrieves all results ordered by submission time (newest first)
    List<Result> findAllByOrderBySubmittedAtDesc();

    // Retrieves student attempts for a specific weekly test
    List<Result> findByStudentIdAndWeeklyTestId(Long studentId, Long weeklyTestId);
}
