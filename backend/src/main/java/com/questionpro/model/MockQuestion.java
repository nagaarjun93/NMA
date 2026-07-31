package com.questionpro.model;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "mock_questions")
public class MockQuestion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "question_text", length = 1500, nullable = false)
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

    @Column(name = "category")
    private String category = "Mock Test";

    @Column(name = "topic")
    private String topic = "General Aptitude";

    @Column(name = "created_at")
    @JsonProperty("created_at")
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
    }

    public MockQuestion() {
        this.createdAt = LocalDateTime.now();
    }

    public MockQuestion(String questionText, String optionA, String optionB, String optionC, String optionD, String correctAnswer, String category, String topic) {
        this.questionText = questionText;
        this.optionA = optionA;
        this.optionB = optionB;
        this.optionC = optionC;
        this.optionD = optionD;
        this.correctAnswer = correctAnswer;
        this.category = category != null ? category : "Mock Test";
        this.topic = topic != null ? topic : "General Aptitude";
        this.createdAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getQuestionText() { return questionText; }
    public void setQuestionText(String questionText) { this.questionText = questionText; }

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

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
