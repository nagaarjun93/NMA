package com.questionpro.model;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.time.LocalDateTime;

@Entity
@Table(name = "weekly_tests")
public class WeeklyTest {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "week_number")
    @JsonProperty("week_number")
    private Integer weekNumber;

    @Column(name = "title")
    @JsonProperty("title")
    private String title;

    @Column(name = "week_name", nullable = false)
    @JsonProperty("week_name")
    private String weekName;

    @Column(nullable = false)
    private String topic;

    @Column(name = "description", columnDefinition = "TEXT")
    @JsonProperty("description")
    private String description;

    @Column(name = "total_questions")
    @JsonProperty("total_questions")
    private Integer totalQuestions = 0;

    @Column(nullable = false)
    private int duration; // in minutes

    @Column(name = "start_time")
    @JsonProperty("start_time")
    private LocalDateTime startTime;

    @Column(name = "end_time")
    @JsonProperty("end_time")
    private LocalDateTime endTime;

    @Column(nullable = false)
    private boolean active = true;

    @Column(name = "created_at")
    @JsonProperty("created_at")
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
    }

    public WeeklyTest() {}

    public WeeklyTest(String weekName, String topic, int duration, boolean active) {
        this.weekName = weekName;
        this.topic = topic;
        this.duration = duration;
        this.active = active;
        this.createdAt = LocalDateTime.now();
    }

    public WeeklyTest(Integer weekNumber, String title, String weekName, String topic, String description, Integer totalQuestions, int duration, LocalDateTime startTime, LocalDateTime endTime, boolean active) {
        this.weekNumber = weekNumber;
        this.title = title;
        this.weekName = weekName;
        this.topic = topic;
        this.description = description;
        this.totalQuestions = totalQuestions != null ? totalQuestions : 0;
        this.duration = duration;
        this.startTime = startTime;
        this.endTime = endTime;
        this.active = active;
        this.createdAt = LocalDateTime.now();
    }

    @JsonProperty("status")
    public String getStatus() {
        LocalDateTime now = LocalDateTime.now();
        if (startTime != null && now.isBefore(startTime)) {
            return "Upcoming";
        }
        if (endTime != null && now.isAfter(endTime)) {
            return "Completed";
        }
        return "Live";
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Integer getWeekNumber() { return weekNumber; }
    public void setWeekNumber(Integer weekNumber) { this.weekNumber = weekNumber; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getWeekName() { return weekName; }
    public void setWeekName(String weekName) { this.weekName = weekName; }

    public String getTopic() { return topic; }
    public void setTopic(String topic) { this.topic = topic; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public Integer getTotalQuestions() { return totalQuestions; }
    public void setTotalQuestions(Integer totalQuestions) { this.totalQuestions = totalQuestions; }

    public int getDuration() { return duration; }
    public void setDuration(int duration) { this.duration = duration; }

    public LocalDateTime getStartTime() { return startTime; }
    public void setStartTime(LocalDateTime startTime) { this.startTime = startTime; }

    public LocalDateTime getEndTime() { return endTime; }
    public void setEndTime(LocalDateTime endTime) { this.endTime = endTime; }

    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}

