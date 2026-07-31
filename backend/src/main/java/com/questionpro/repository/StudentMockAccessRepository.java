package com.questionpro.repository;

import com.questionpro.model.StudentMockAccess;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface StudentMockAccessRepository extends JpaRepository<StudentMockAccess, Long> {
    Optional<StudentMockAccess> findByStudentId(Long studentId);
    List<StudentMockAccess> findByStudentIdIn(List<Long> studentIds);
}
