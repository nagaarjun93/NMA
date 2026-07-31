package com.questionpro.model;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;

@Entity
@Table(name = "questions")
public class Question {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "question_text", length = 1500, nullable = true)
    @JsonProperty("question_text")
    @JsonAlias({"questionText", "question_text"})
    private String questionText;

    @Column(name = "option_a", length = 500, nullable = false)
    @JsonProperty("option_a")
    @JsonAlias({"optionA", "option_a"})
    private String optionA;

    @Column(name = "option_b", length = 500, nullable = false)
    @JsonProperty("option_b")
    @JsonAlias({"optionB", "option_b"})
    private String optionB;

    @Column(name = "option_c", length = 500, nullable = false)
    @JsonProperty("option_c")
    @JsonAlias({"optionC", "option_c"})
    private String optionC;

    @Column(name = "option_d", length = 500, nullable = false)
    @JsonProperty("option_d")
    @JsonAlias({"optionD", "option_d"})
    private String optionD;

    @Column(name = "correct_answer", length = 10, nullable = false)
    @JsonProperty("correct_answer")
    @JsonAlias({"correctAnswer", "correct_answer"})
    private String correctAnswer;

    @Column(name = "category", nullable = false)
    private String category;

    @Column(name = "topic")
    private String topic;

    @Column(name = "file_path", length = 1000)
    @JsonProperty("file_path")
    @JsonAlias({"filePath", "file_path"})
    private String filePath;

    @Column(name = "difficulty_level", length = 50)
    @JsonProperty("difficulty_level")
    @JsonAlias({"difficultyLevel", "difficulty_level"})
    private String difficultyLevel;

    @Column(name = "explanation", length = 1500)
    @JsonProperty("explanation")
    private String explanation;

    @Column(name = "weekly_test_id")
    @JsonProperty("weekly_test_id")
    @JsonAlias({"weeklyTestId", "weekly_test_id"})
    private Long weeklyTestId;

    @Column(name = "created_at")
    private java.time.LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) {
            createdAt = java.time.LocalDateTime.now();
        }
    }

    public Question() {
        this.createdAt = java.time.LocalDateTime.now();
    }

    public Question(String questionText, String optionA, String optionB, String optionC, String optionD, String correctAnswer, String category, String topic, String filePath) {
        this.questionText = questionText != null ? questionText : "";
        this.optionA = optionA;
        this.optionB = optionB;
        this.optionC = optionC;
        this.optionD = optionD;
        this.correctAnswer = correctAnswer;
        this.category = category;
        this.topic = topic;
        this.filePath = filePath;
        this.createdAt = java.time.LocalDateTime.now();
    }

    public Question(String questionText, String optionA, String optionB, String optionC, String optionD, String correctAnswer, String category, String topic, String filePath, String difficultyLevel, String explanation) {
        this(questionText, optionA, optionB, optionC, optionD, correctAnswer, category, topic, filePath);
        this.difficultyLevel = difficultyLevel;
        this.explanation = explanation;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getQuestionText() { return questionText != null ? questionText : ""; }
    public void setQuestionText(String questionText) { this.questionText = questionText != null ? questionText : ""; }

    public String getOptionA() { return optionA; }
    public void setOptionA(String optionA) { this.optionA = optionA; }

    public String getOptionB() { return optionB; }
    public void setOptionB(String optionB) { this.optionB = optionB; }

    public String getOptionC() { return optionC; }
    public void setOptionC(String optionC) { this.optionC = optionC; }

    public String getOptionD() { return optionD; }
    public void setOptionD(String optionD) { this.optionD = optionD; }

    public String getCorrectAnswer() { return correctAnswer; }
    public void setCorrectAnswer(String correctAnswer) { this.correctAnswer = correctAnswer; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getTopic() { return topic; }
    public void setTopic(String topic) { this.topic = topic; }

    public String getFilePath() { return filePath; }
    public void setFilePath(String filePath) { this.filePath = filePath; }

    public String getDifficultyLevel() { return difficultyLevel; }
    public void setDifficultyLevel(String difficultyLevel) { this.difficultyLevel = difficultyLevel; }

    public String getExplanation() { return explanation; }
    public void setExplanation(String explanation) { this.explanation = explanation; }

    public Long getWeeklyTestId() { return weeklyTestId; }
    public void setWeeklyTestId(Long weeklyTestId) { this.weeklyTestId = weeklyTestId; }

    public java.time.LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(java.time.LocalDateTime createdAt) { this.createdAt = createdAt; }
}
