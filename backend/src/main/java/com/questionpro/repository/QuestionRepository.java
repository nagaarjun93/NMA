package com.questionpro.repository;

import com.questionpro.model.Question;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

public interface QuestionRepository extends JpaRepository<Question, Long> {
    
    List<Question> findByCategory(String category);

    List<Question> findByTopic(String topic);

    List<Question> findByWeeklyTestId(Long weeklyTestId);

    long countByWeeklyTestId(Long weeklyTestId);

    List<Question> findByTopicIgnoreCase(String topic);

    List<Question> findByCategoryAndTopic(String category, String topic);

    @Query("SELECT DISTINCT q.category FROM Question q WHERE q.category IS NOT NULL")
    List<String> findDistinctCategories();

    @Query("SELECT DISTINCT q.topic FROM Question q WHERE q.topic IS NOT NULL AND q.topic != ''")
    List<String> findDistinctTopics();

    @Query("SELECT q.category, COUNT(q), MAX(q.createdAt) FROM Question q GROUP BY q.category")
    List<Object[]> countQuestionsPerCategory();

    List<Question> findByQuestionTextContainingIgnoreCase(String searchText);
    
    List<Question> findByCategoryAndQuestionTextContainingIgnoreCase(String category, String searchText);

    List<Question> findByTopicIgnoreCaseAndQuestionTextContainingIgnoreCase(String topic, String searchText);

    List<Question> findByWeeklyTestIdAndQuestionTextContainingIgnoreCase(Long weeklyTestId, String searchText);

    boolean existsByWeeklyTestIdAndQuestionTextIgnoreCase(Long weeklyTestId, String questionText);
}

