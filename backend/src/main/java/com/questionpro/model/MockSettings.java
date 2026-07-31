package com.questionpro.model;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "mock_settings")
public class MockSettings {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "passing_marks", nullable = false)
    @JsonProperty("passing_marks")
    @JsonAlias({"pass_mark", "passing_marks", "passingMarks"})
    private int passingMarks = 35;

    @Column(name = "duration_minutes", nullable = false)
    @JsonProperty("duration_minutes")
    @JsonAlias({"duration_minutes", "durationMinutes"})
    private int durationMinutes = 45;

    @Column(name = "updated_at")
    @JsonProperty("updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    @PreUpdate
    protected void onSave() {
        this.updatedAt = LocalDateTime.now();
    }

    public MockSettings() {
        this.updatedAt = LocalDateTime.now();
    }

    public MockSettings(int passingMarks, int durationMinutes) {
        this.passingMarks = passingMarks;
        this.durationMinutes = durationMinutes;
        this.updatedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public int getPassingMarks() { return passingMarks; }
    public void setPassingMarks(int passingMarks) { this.passingMarks = passingMarks; }

    public int getDurationMinutes() { return durationMinutes; }
    public void setDurationMinutes(int durationMinutes) { this.durationMinutes = durationMinutes; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
