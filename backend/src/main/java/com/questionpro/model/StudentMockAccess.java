package com.questionpro.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "student_mock_access")
public class StudentMockAccess {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "student_id", nullable = false, unique = true)
    @JsonProperty("student_id")
    private Long studentId;

    @Column(name = "access_enabled", nullable = false)
    @JsonProperty("access_enabled")
    private boolean accessEnabled = false;

    @Column(name = "updated_at")
    @JsonProperty("updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    @PreUpdate
    protected void onSave() {
        this.updatedAt = LocalDateTime.now();
    }

    public StudentMockAccess() {
        this.updatedAt = LocalDateTime.now();
    }

    public StudentMockAccess(Long studentId, boolean accessEnabled) {
        this.studentId = studentId;
        this.accessEnabled = accessEnabled;
        this.updatedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getStudentId() { return studentId; }
    public void setStudentId(Long studentId) { this.studentId = studentId; }

    public boolean isAccessEnabled() { return accessEnabled; }
    public void setAccessEnabled(boolean accessEnabled) { this.accessEnabled = accessEnabled; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
