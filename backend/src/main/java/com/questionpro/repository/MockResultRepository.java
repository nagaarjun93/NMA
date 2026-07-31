package com.questionpro.repository;

import com.questionpro.model.MockResult;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MockResultRepository extends JpaRepository<MockResult, Long> {
    Optional<MockResult> findFirstByStudentIdOrderBySubmittedAtDesc(Long studentId);
    boolean existsByStudentId(Long studentId);
    List<MockResult> findAllByOrderBySubmittedAtDesc();
}
