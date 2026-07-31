package com.questionpro.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "mock_results")
public class MockResult {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;

    @Column(name = "score", nullable = false)
    private int score;

    @Column(name = "total", nullable = false)
    private int total;

    @Column(name = "correct_answers", nullable = false)
    @JsonProperty("correct_answers")
    private int correctAnswers;

    @Column(name = "wrong_answers", nullable = false)
    @JsonProperty("wrong_answers")
    private int wrongAnswers;

    @Column(name = "pass_status", nullable = false)
    @JsonProperty("pass_status")
    private String passStatus;

    @Column(name = "passed", nullable = false)
    @JsonProperty("passed")
    private Boolean passed = false;

    @Column(name = "percentage", nullable = false)
    private double percentage;

    @Column(name = "time_taken")
    @JsonProperty("time_taken")
    private long timeTaken;

    @Column(name = "submitted_at")
    @JsonProperty("submitted_at")
    private LocalDateTime submittedAt;

    @PrePersist
    protected void onCreate() {
        if (submittedAt == null) {
            submittedAt = LocalDateTime.now();
        }
    }

    public MockResult() {
        this.submittedAt = LocalDateTime.now();
    }

    public MockResult(Student student, int score, int total, int correctAnswers, int wrongAnswers, String passStatus, double percentage, long timeTaken) {
        this.student = student;
        this.score = score;
        this.total = total;
        this.correctAnswers = correctAnswers;
        this.wrongAnswers = wrongAnswers;
        this.passStatus = passStatus;
        this.passed = "PASS".equalsIgnoreCase(passStatus);
        this.percentage = percentage;
        this.timeTaken = timeTaken;
        this.submittedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Student getStudent() { return student; }
    public void setStudent(Student student) { this.student = student; }

    public int getScore() { return score; }
    public void setScore(int score) { this.score = score; }

    public int getTotal() { return total; }
    public void setTotal(int total) { this.total = total; }

    public int getCorrectAnswers() { return correctAnswers; }
    public void setCorrectAnswers(int correctAnswers) { this.correctAnswers = correctAnswers; }

    public int getWrongAnswers() { return wrongAnswers; }
    public void setWrongAnswers(int wrongAnswers) { this.wrongAnswers = wrongAnswers; }

    public String getPassStatus() { return passStatus; }
    public void setPassStatus(String passStatus) { 
        this.passStatus = passStatus; 
        this.passed = "PASS".equalsIgnoreCase(passStatus);
    }

    public Boolean getPassed() { return passed != null ? passed : "PASS".equalsIgnoreCase(passStatus); }
    public void setPassed(Boolean passed) { this.passed = passed; }

    public double getPercentage() { return percentage; }
    public void setPercentage(double percentage) { this.percentage = percentage; }

    public long getTimeTaken() { return timeTaken; }
    public void setTimeTaken(long timeTaken) { this.timeTaken = timeTaken; }

    public LocalDateTime getSubmittedAt() { return submittedAt; }
    public void setSubmittedAt(LocalDateTime submittedAt) { this.submittedAt = submittedAt; }
}
