package com.questionpro.controller;

import com.questionpro.model.CategoryDuration;
import com.questionpro.model.Question;
import com.questionpro.model.Result;
import com.questionpro.model.Student;
import com.questionpro.repository.CategoryDurationRepository;
import com.questionpro.repository.QuestionRepository;
import com.questionpro.repository.ResultRepository;
import com.questionpro.repository.StudentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api")
public class ExamController {

    @Autowired
    private QuestionRepository questionRepository;

    @Autowired
    private ResultRepository resultRepository;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private CategoryDurationRepository categoryDurationRepository;

    @GetMapping("/categories")
    public ResponseEntity<List<String>> getCategories() {
        return ResponseEntity.ok(questionRepository.findDistinctCategories());
    }

    @GetMapping("/topics")
    public ResponseEntity<List<String>> getTopics() {
        return ResponseEntity.ok(questionRepository.findDistinctTopics());
    }

    @GetMapping("/categories/details")
    public ResponseEntity<List<Map<String, Object>>> getCategoriesDetails() {
        List<Object[]> categoryCounts = questionRepository.countQuestionsPerCategory();
        List<Map<String, Object>> response = new ArrayList<>();

        for (Object[] row : categoryCounts) {
            String category = (String) row[0];
            Long count = (Long) row[1];
            java.time.LocalDateTime latestUpdate = row.length > 2 && row[2] != null ? (java.time.LocalDateTime) row[2] : java.time.LocalDateTime.MIN;

            Map<String, Object> map = new HashMap<>();
            map.put("category", category);
            map.put("questionCount", count);

            Optional<CategoryDuration> durationOpt = categoryDurationRepository.findById(category);
            if (durationOpt.isPresent()) {
                int dur = durationOpt.get().getDurationMinutes();
                map.put("estimatedTime", dur + " mins");
                map.put("durationMinutes", dur);
            } else {
                map.put("estimatedTime", count + " mins");
                map.put("durationMinutes", null);
            }

            map.put("latestUpdate", latestUpdate);
            response.add(map);
        }

        response.sort((a, b) -> {
            java.time.LocalDateTime da = (java.time.LocalDateTime) a.get("latestUpdate");
            java.time.LocalDateTime db = (java.time.LocalDateTime) b.get("latestUpdate");
            return db.compareTo(da);
        });

        if (!response.isEmpty()) {
            response.get(0).put("isLatest", true);
        }

        return ResponseEntity.ok(response);
    }

    @GetMapping("/exam")
    public ResponseEntity<?> getQuestionsForExam(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String topic,
            @RequestParam(required = false) Long weekly_test_id) {
        
        List<Question> questions = new ArrayList<>();
        if (weekly_test_id != null && weekly_test_id > 0) {
            questions = questionRepository.findByWeeklyTestId(weekly_test_id);
        }

        if (questions.isEmpty()) {
            if (topic != null && !topic.trim().isEmpty()) {
                questions = questionRepository.findByTopic(topic.trim());
                if (questions.isEmpty() && category != null && !category.trim().isEmpty()) {
                    questions = questionRepository.findByCategory(category.trim());
                }
            } else if (category != null && !category.trim().isEmpty()) {
                questions = questionRepository.findByCategory(category.trim());
                if (questions.isEmpty()) {
                    questions = questionRepository.findByTopic(category.trim());
                }
            } else {
                questions = questionRepository.findAll();
            }
        }

        // CRITICAL REQUIREMENT: Clear correct_answer so students cannot inspect client-side
        List<Question> secureQuestions = questions.stream().map(q -> {
            Question secure = new Question();
            secure.setId(q.getId());
            secure.setQuestionText(q.getQuestionText());
            secure.setOptionA(q.getOptionA());
            secure.setOptionB(q.getOptionB());
            secure.setOptionC(q.getOptionC());
            secure.setOptionD(q.getOptionD());
            secure.setCategory(q.getCategory());
            secure.setTopic(q.getTopic());
            secure.setFilePath(q.getFilePath());
            secure.setWeeklyTestId(q.getWeeklyTestId());
            secure.setCorrectAnswer(null); // Mask solution
            return secure;
        }).collect(Collectors.toList());

        return ResponseEntity.ok(secureQuestions);
    }

    @Autowired
    private com.questionpro.repository.WeeklyTestRepository weeklyTestRepository;

    private Long parseLong(Object obj) {
        if (obj == null) return null;
        if (obj instanceof Number n) return n.longValue();
        try {
            return Long.parseLong(obj.toString().trim());
        } catch (Exception e) {
            return null;
        }
    }

    private int parseIntOrDefault(Object obj, int defaultValue) {
        if (obj == null) return defaultValue;
        if (obj instanceof Number n) return n.intValue();
        try {
            return Integer.parseInt(obj.toString().trim());
        } catch (Exception e) {
            return defaultValue;
        }
    }

    @PostMapping("/results")
    public ResponseEntity<?> submitExam(@RequestBody Map<String, Object> submissionRequest) {
        try {
            if (submissionRequest == null) {
                return ResponseEntity.badRequest().body("Error: Empty submission request.");
            }

            String category = (String) submissionRequest.get("category");
            String topic = (String) submissionRequest.get("topic");

            Long weeklyTestId = parseLong(submissionRequest.get("weekly_test_id"));
            if (weeklyTestId == null) {
                weeklyTestId = parseLong(submissionRequest.get("weeklyTestId"));
            }

            if (weeklyTestId != null && weeklyTestId > 0) {
                Optional<com.questionpro.model.WeeklyTest> wtOpt = weeklyTestRepository.findById(weeklyTestId);
                if (wtOpt.isPresent()) {
                    com.questionpro.model.WeeklyTest wt = wtOpt.get();
                    if (category == null || category.trim().isEmpty()) {
                        category = wt.getTopic() != null ? wt.getTopic() : wt.getWeekName();
                    }
                    if (topic == null || topic.trim().isEmpty()) {
                        topic = wt.getTopic();
                    }
                }
            }

            if ((category == null || category.trim().isEmpty()) && (topic == null || topic.trim().isEmpty()) && (weeklyTestId == null || weeklyTestId <= 0)) {
                return ResponseEntity.badRequest().body("Error: Missing exam category, topic, or weekly test selection.");
            }

            Map<?, ?> rawAnswers = (Map<?, ?>) submissionRequest.get("answers");
            if (rawAnswers == null) {
                rawAnswers = new HashMap<>();
            }

            String email = SecurityContextHolder.getContext().getAuthentication().getName();
            Optional<Student> studentOpt = studentRepository.findByEmail(email);
            if (studentOpt.isEmpty()) {
                return ResponseEntity.status(401).body("Error: Unauthorized student profile.");
            }
            Student student = studentOpt.get();

            // Single attempt check for weekly test
            if (weeklyTestId != null && weeklyTestId > 0) {
                List<Result> existingAttempts = resultRepository.findByStudentIdAndWeeklyTestId(student.getId(), weeklyTestId);
                if (!existingAttempts.isEmpty()) {
                    return ResponseEntity.badRequest().body("Error: You have already attempted this weekly test. Each student can attempt a weekly test only once.");
                }
            }

            // Retrieve actual questions from database for secure grading
            List<Question> actualQuestions = new ArrayList<>();
            if (weeklyTestId != null && weeklyTestId > 0) {
                actualQuestions = questionRepository.findByWeeklyTestId(weeklyTestId);
            }

            if (actualQuestions.isEmpty()) {
                if (topic != null && !topic.trim().isEmpty()) {
                    actualQuestions = questionRepository.findByTopic(topic.trim());
                    if (actualQuestions.isEmpty() && category != null) {
                        actualQuestions = questionRepository.findByCategory(category.trim());
                    }
                } else if (category != null && !category.trim().isEmpty()) {
                    actualQuestions = questionRepository.findByCategory(category.trim());
                    if (actualQuestions.isEmpty()) {
                        actualQuestions = questionRepository.findByTopic(category.trim());
                    }
                }
            }

            int score = 0;
            int total = actualQuestions.size();

            for (Question question : actualQuestions) {
                String questionIdStr = String.valueOf(question.getId());
                Object answerObj = rawAnswers.get(questionIdStr);
                if (answerObj != null) {
                    String submittedAnswer = String.valueOf(answerObj);
                    if (submittedAnswer.equalsIgnoreCase(question.getCorrectAnswer())) {
                        score++;
                    }
                }
            }

            String answersJson = "{}";
            try {
                StringBuilder sb = new StringBuilder("{");
                boolean first = true;
                for (Map.Entry<?, ?> entry : rawAnswers.entrySet()) {
                    if (!first) sb.append(",");
                    sb.append("\"").append(entry.getKey()).append("\":\"").append(entry.getValue()).append("\"");
                    first = false;
                }
                sb.append("}");
                answersJson = sb.toString();
            } catch (Exception e) {
                answersJson = "{}";
            }

            int timeTaken = 0;
            if (submissionRequest.containsKey("time_taken")) {
                timeTaken = parseIntOrDefault(submissionRequest.get("time_taken"), 0);
            } else if (submissionRequest.containsKey("timeTaken")) {
                timeTaken = parseIntOrDefault(submissionRequest.get("timeTaken"), 0);
            }

            int correctAnswers = score;
            int wrongAnswers = total - score;
            int percentage = total > 0 ? (int) Math.round(((double) score / total) * 100) : 0;
            String passStatus = percentage >= 50 ? "PASS" : "FAIL";

            String resultSubject = topic != null && !topic.trim().isEmpty() ? topic : (category != null ? category : "Aptitude Assessment");

            Result result = new Result(student, resultSubject, score, total, answersJson, timeTaken, correctAnswers, wrongAnswers);
            result.setWeeklyTestId(weeklyTestId);
            Result savedResult = resultRepository.save(result);

            Map<String, Object> response = new HashMap<>();
            response.put("id", savedResult.getId());
            response.put("score", savedResult.getScore());
            response.put("total", savedResult.getTotal());
            response.put("correct_answers", correctAnswers);
            response.put("wrong_answers", wrongAnswers);
            response.put("percentage", percentage);
            response.put("time_taken", timeTaken);
            response.put("pass_status", passStatus);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body(Map.of("message", "Internal error processing exam submission: " + e.getMessage()));
        }
    }

    @GetMapping("/leaderboard")
    public ResponseEntity<?> getLeaderboard() {
        List<Result> topResults = resultRepository.findTop10ByOrderByScoreDesc();

        List<Map<String, Object>> responseList = topResults.stream().map(result -> {
            Map<String, Object> map = new HashMap<>();
            map.put("id", result.getId());
            map.put("category", result.getCategory());
            map.put("score", result.getScore());
            map.put("total", result.getTotal());
            map.put("submittedAt", result.getSubmittedAt());

            Student s = result.getStudent();
            Map<String, Object> studentMap = new HashMap<>();
            studentMap.put("id", s.getId());
            studentMap.put("name", s.getName());
            studentMap.put("email", s.getEmail());
            studentMap.put("phone", s.getPhone());
            map.put("student", studentMap);

            return map;
        }).collect(Collectors.toList());

        return ResponseEntity.ok(responseList);
    }
}
