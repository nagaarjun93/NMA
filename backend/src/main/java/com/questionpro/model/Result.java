package com.questionpro.model;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.time.LocalDateTime;

@Entity
@Table(name = "results")
public class Result {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;

    @Column(nullable = false)
    private String category;

    @Column(nullable = false)
    private int score;

    @Column(nullable = false)
    private int total;

    @Column(name = "submitted_at")
    @JsonProperty("submitted_at")
    private LocalDateTime submittedAt;

    // Stores student's submitted answers as JSON: {"questionId":"submittedAnswer", ...}
    @Column(name = "answers_json", columnDefinition = "TEXT")
    @JsonProperty("answers_json")
    private String answersJson;

    @Column(name = "time_taken")
    @JsonProperty("time_taken")
    private Integer timeTaken = 0; // in seconds

    @Column(name = "correct_answers")
    @JsonProperty("correct_answers")
    private Integer correctAnswers = 0;

    @Column(name = "wrong_answers")
    @JsonProperty("wrong_answers")
    private Integer wrongAnswers = 0;

    @Column(name = "weekly_test_id")
    @JsonProperty("weekly_test_id")
    private Long weeklyTestId;

    @PrePersist
    protected void onCreate() {
        submittedAt = LocalDateTime.now();
    }

    public Result() {}

    public Result(Student student, String category, int score, int total) {
        this.student = student;
        this.category = category;
        this.score = score;
        this.total = total;
    }

    public Result(Student student, String category, int score, int total, String answersJson) {
        this.student = student;
        this.category = category;
        this.score = score;
        this.total = total;
        this.answersJson = answersJson;
    }

    public Result(Student student, String category, int score, int total, String answersJson, Integer timeTaken, Integer correctAnswers, Integer wrongAnswers) {
        this.student = student;
        this.category = category;
        this.score = score;
        this.total = total;
        this.answersJson = answersJson;
        this.timeTaken = timeTaken != null ? timeTaken : 0;
        this.correctAnswers = correctAnswers != null ? correctAnswers : 0;
        this.wrongAnswers = wrongAnswers != null ? wrongAnswers : 0;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Student getStudent() { return student; }
    public void setStudent(Student student) { this.student = student; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public int getScore() { return score; }
    public void setScore(int score) { this.score = score; }

    public int getTotal() { return total; }
    public void setTotal(int total) { this.total = total; }

    public LocalDateTime getSubmittedAt() { return submittedAt; }
    public void setSubmittedAt(LocalDateTime submittedAt) { this.submittedAt = submittedAt; }

    public String getAnswersJson() { return answersJson; }
    public void setAnswersJson(String answersJson) { this.answersJson = answersJson; }

    public Integer getTimeTaken() { return timeTaken != null ? timeTaken : 0; }
    public void setTimeTaken(Integer timeTaken) { this.timeTaken = timeTaken != null ? timeTaken : 0; }

    public Integer getCorrectAnswers() { return correctAnswers != null ? correctAnswers : 0; }
    public void setCorrectAnswers(Integer correctAnswers) { this.correctAnswers = correctAnswers != null ? correctAnswers : 0; }

    public Integer getWrongAnswers() { return wrongAnswers != null ? wrongAnswers : 0; }
    public void setWrongAnswers(Integer wrongAnswers) { this.wrongAnswers = wrongAnswers != null ? wrongAnswers : 0; }

    public Long getWeeklyTestId() { return weeklyTestId; }
    public void setWeeklyTestId(Long weeklyTestId) { this.weeklyTestId = weeklyTestId; }

    @Column(name = "marked", nullable = false)
    private boolean marked = false;

    public boolean isMarked() { return marked; }
    public void setMarked(boolean marked) { this.marked = marked; }
}
