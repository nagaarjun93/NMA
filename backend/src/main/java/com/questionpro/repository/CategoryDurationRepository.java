package com.questionpro.repository;

import com.questionpro.model.CategoryDuration;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CategoryDurationRepository extends JpaRepository<CategoryDuration, String> {
}
