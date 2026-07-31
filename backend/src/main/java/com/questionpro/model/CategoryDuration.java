package com.questionpro.model;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonProperty;

@Entity
@Table(name = "category_durations")
public class CategoryDuration {

    @Id
    @Column(name = "category", nullable = false)
    private String category;

    @Column(name = "duration_minutes", nullable = false)
    @JsonProperty("duration_minutes")
    private int durationMinutes;

    public CategoryDuration() {}

    public CategoryDuration(String category, int durationMinutes) {
        this.category = category;
        this.durationMinutes = durationMinutes;
    }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public int getDurationMinutes() { return durationMinutes; }
    public void setDurationMinutes(int durationMinutes) { this.durationMinutes = durationMinutes; }
}
