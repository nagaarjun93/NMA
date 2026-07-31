package com.questionpro.repository;

import com.questionpro.model.MockSettings;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface MockSettingsRepository extends JpaRepository<MockSettings, Long> {
    Optional<MockSettings> findFirstByOrderByIdAsc();
}
