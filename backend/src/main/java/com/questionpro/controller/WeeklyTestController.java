package com.questionpro.controller;

import com.questionpro.model.Question;
import com.questionpro.model.Result;
import com.questionpro.model.Student;
import com.questionpro.model.WeeklyTest;
import com.questionpro.repository.QuestionRepository;
import com.questionpro.repository.ResultRepository;
import com.questionpro.repository.StudentRepository;
import com.questionpro.repository.WeeklyTestRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api")
public class WeeklyTestController {

    @Autowired
    private WeeklyTestRepository weeklyTestRepository;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private ResultRepository resultRepository;

    @Autowired
    private QuestionRepository questionRepository;

    // Helper method to parse ISO or local datetime strings
    private LocalDateTime parseDateTime(Object dateObj) {
        if (dateObj == null) return null;
        String str = String.valueOf(dateObj).trim();
        if (str.isEmpty()) return null;
        try {
            if (str.length() == 16) { // e.g. 2026-07-29T10:00
                return LocalDateTime.parse(str, DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm"));
            }
            return LocalDateTime.parse(str, DateTimeFormatter.ISO_DATE_TIME);
        } catch (Exception e) {
            try {
                return LocalDateTime.parse(str.replace(" ", "T"));
            } catch (Exception ex) {
                return null;
            }
        }
    }

    // Publish / Create a new weekly test (Admin only)
    @PostMapping("/admin/weekly")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<?> publishWeeklyTest(@RequestBody Map<String, Object> request) {
        String topic = (String) request.get("topic");
        String title = (String) request.get("title");
        String description = (String) request.get("description");

        Integer weekNumber = null;
        if (request.get("week_number") != null) {
            try {
                weekNumber = ((Number) request.get("week_number")).intValue();
            } catch (Exception ignored) {}
        }

        String weekName = (String) request.get("week_name");
        if (weekName == null || weekName.trim().isEmpty()) {
            if (weekNumber != null && title != null && !title.trim().isEmpty()) {
                weekName = "Week " + weekNumber + ": " + title.trim();
            } else if (weekNumber != null) {
                weekName = "Week " + weekNumber;
            } else if (title != null && !title.trim().isEmpty()) {
                weekName = title.trim();
            } else {
                weekName = "Weekly Test";
            }
        }

        if (topic == null || topic.trim().isEmpty() || !request.containsKey("duration")) {
            return ResponseEntity.badRequest().body("Error: Missing required fields (topic, duration).");
        }

        int duration = ((Number) request.get("duration")).intValue();

        Integer totalQuestions = 0;
        if (request.get("total_questions") != null) {
            try {
                totalQuestions = ((Number) request.get("total_questions")).intValue();
            } catch (Exception ignored) {}
        }

        LocalDateTime startTime = parseDateTime(request.get("start_time"));
        LocalDateTime endTime = parseDateTime(request.get("end_time"));

        // Archive all existing weekly tests (set active = false) if requested
        List<WeeklyTest> allTests = weeklyTestRepository.findAll();
        for (WeeklyTest test : allTests) {
            if (test.isActive()) {
                test.setActive(false);
            }
        }
        weeklyTestRepository.saveAll(allTests);

        // Create and save the new active weekly test
        WeeklyTest newTest = new WeeklyTest(
                weekNumber,
                title != null ? title.trim() : weekName,
                weekName,
                topic.trim(),
                description != null ? description.trim() : "",
                totalQuestions,
                duration,
                startTime != null ? startTime : LocalDateTime.now(),
                endTime != null ? endTime : LocalDateTime.now().plusDays(7),
                true
        );

        WeeklyTest savedTest = weeklyTestRepository.save(newTest);

        return ResponseEntity.ok(savedTest);
    }

    // Update an existing weekly test (Admin only)
    @PutMapping("/admin/weekly/{id}")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<?> updateWeeklyTest(@PathVariable Long id, @RequestBody Map<String, Object> request) {
        Optional<WeeklyTest> testOpt = weeklyTestRepository.findById(id);
        if (testOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Error: Weekly test not found.");
        }

        WeeklyTest test = testOpt.get();

        if (request.containsKey("week_number") && request.get("week_number") != null) {
            test.setWeekNumber(((Number) request.get("week_number")).intValue());
        }
        if (request.containsKey("title") && request.get("title") != null) {
            test.setTitle(String.valueOf(request.get("title")).trim());
        }
        if (request.containsKey("week_name") && request.get("week_name") != null) {
            test.setWeekName(String.valueOf(request.get("week_name")).trim());
        }
        if (request.containsKey("topic") && request.get("topic") != null) {
            test.setTopic(String.valueOf(request.get("topic")).trim());
        }
        if (request.containsKey("description") && request.get("description") != null) {
            test.setDescription(String.valueOf(request.get("description")).trim());
        }
        if (request.containsKey("total_questions") && request.get("total_questions") != null) {
            test.setTotalQuestions(((Number) request.get("total_questions")).intValue());
        }
        if (request.containsKey("duration") && request.get("duration") != null) {
            test.setDuration(((Number) request.get("duration")).intValue());
        }
        if (request.containsKey("start_time")) {
            test.setStartTime(parseDateTime(request.get("start_time")));
        }
        if (request.containsKey("end_time")) {
            test.setEndTime(parseDateTime(request.get("end_time")));
        }
        if (request.containsKey("active")) {
            test.setActive(Boolean.TRUE.equals(request.get("active")));
        }

        WeeklyTest updatedTest = weeklyTestRepository.save(test);
        return ResponseEntity.ok(updatedTest);
    }

    // Delete a weekly test (Admin only)
    @DeleteMapping("/admin/weekly/{id}")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<?> deleteWeeklyTest(@PathVariable Long id) {
        Optional<WeeklyTest> testOpt = weeklyTestRepository.findById(id);
        if (testOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Error: Weekly test not found.");
        }

        // Remove association on questions linked to this test
        List<Question> linkedQuestions = questionRepository.findByWeeklyTestId(id);
        for (Question q : linkedQuestions) {
            q.setWeeklyTestId(null);
        }
        questionRepository.saveAll(linkedQuestions);

        weeklyTestRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Weekly test deleted successfully.", "id", id));
    }

    // Upload CSV of questions specifically for a weekly test (Admin only)
    @PostMapping("/admin/weekly/{id}/questions")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<?> uploadQuestionsForTest(@PathVariable Long id, @RequestParam("file") MultipartFile file) {
        Optional<WeeklyTest> testOpt = weeklyTestRepository.findById(id);
        if (testOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Error: Weekly test not found.");
        }
        WeeklyTest test = testOpt.get();

        if (file == null || file.isEmpty()) {
            return ResponseEntity.badRequest().body("Invalid CSV format. Please use the provided sample format.");
        }

        List<Question> existingLinked = questionRepository.findByWeeklyTestId(id);
        Set<String> existingTexts = existingLinked.stream()
                .map(q -> q.getQuestionText() != null ? q.getQuestionText().trim().toLowerCase() : "")
                .filter(s -> !s.isEmpty())
                .collect(Collectors.toSet());

        try (BufferedReader reader = new BufferedReader(new InputStreamReader(file.getInputStream(), StandardCharsets.UTF_8))) {
            List<Question> newQuestions = new ArrayList<>();
            String line;
            boolean isHeader = true;
            int totalLinesParsed = 0;

            while ((line = reader.readLine()) != null) {
                if (line.trim().isEmpty()) continue;
                String[] parts = line.split(",(?=(?:[^\"]*\"[^\"]*\")*[^\"]*$)");
                if (isHeader) {
                    isHeader = false;
                    // Check if first line is header
                    if (parts[0].toLowerCase().contains("question") || parts[0].toLowerCase().contains("option")) continue;
                }

                if (parts.length >= 6) {
                    totalLinesParsed++;
                    String qText = parts[0].replace("\"", "").trim();
                    String optA = parts[1].replace("\"", "").trim();
                    String optB = parts[2].replace("\"", "").trim();
                    String optC = parts[3].replace("\"", "").trim();
                    String optD = parts[4].replace("\"", "").trim();
                    String correct = parts[5].replace("\"", "").trim().toUpperCase();

                    if (qText.isEmpty() || optA.isEmpty() || optB.isEmpty() || optC.isEmpty() || optD.isEmpty()) {
                        continue;
                    }

                    if (!correct.equals("A") && !correct.equals("B") && !correct.equals("C") && !correct.equals("D")) {
                        correct = "A";
                    }

                    String qTextLower = qText.toLowerCase();
                    if (!existingTexts.contains(qTextLower)) {
                        Question q = new Question(qText, optA, optB, optC, optD, correct, test.getTopic(), test.getTopic(), null);
                        q.setWeeklyTestId(id);
                        newQuestions.add(q);
                        existingTexts.add(qTextLower);
                    }
                }
            }

            if (totalLinesParsed == 0 && newQuestions.isEmpty()) {
                return ResponseEntity.badRequest().body("Invalid CSV format. Please use the provided sample format.");
            }

            if (!newQuestions.isEmpty()) {
                questionRepository.saveAll(newQuestions);
            }

            long totalCount = questionRepository.countByWeeklyTestId(id);
            test.setTotalQuestions((int) totalCount);
            weeklyTestRepository.save(test);

            return ResponseEntity.ok(Map.of(
                    "message", "Questions uploaded successfully.",
                    "inserted_count", newQuestions.size(),
                    "total_questions", totalCount
            ));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error processing question file: " + e.getMessage());
        }
    }

    // Get all weekly tests log (Admin only)
    @GetMapping("/admin/weekly")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<List<Map<String, Object>>> getAllWeeklyTests() {
        List<WeeklyTest> tests = weeklyTestRepository.findAllByOrderByCreatedAtDesc();
        List<Map<String, Object>> response = new ArrayList<>();

        for (WeeklyTest test : tests) {
            Map<String, Object> map = new HashMap<>();
            map.put("id", test.getId());
            map.put("week_number", test.getWeekNumber());
            map.put("title", test.getTitle());
            map.put("week_name", test.getWeekName());
            map.put("topic", test.getTopic());
            map.put("description", test.getDescription());
            map.put("duration", test.getDuration());
            map.put("start_time", test.getStartTime());
            map.put("end_time", test.getEndTime());
            map.put("status", test.getStatus());
            map.put("active", test.isActive());
            map.put("created_at", test.getCreatedAt());

            long countByTestId = questionRepository.countByWeeklyTestId(test.getId());
            if (countByTestId > 0) {
                map.put("total_questions", countByTestId);
            } else {
                List<Question> topicQuestions = questionRepository.findByTopic(test.getTopic());
                if (topicQuestions.isEmpty()) {
                    topicQuestions = questionRepository.findByCategory(test.getTopic());
                }
                map.put("total_questions", test.getTotalQuestions() != null && test.getTotalQuestions() > 0 ? test.getTotalQuestions() : topicQuestions.size());
            }

            response.add(map);
        }

        return ResponseEntity.ok(response);
    }

    // Get active/current weekly test for students
    @GetMapping({"/student/weekly/active", "/student/weekly/current"})
    @PreAuthorize("hasAuthority('ROLE_STUDENT')")
    public ResponseEntity<?> getActiveWeeklyTest() {
        Optional<WeeklyTest> activeOpt = weeklyTestRepository.findFirstByActiveTrueOrderByCreatedAtDesc();
        if (activeOpt.isEmpty()) {
            List<WeeklyTest> allTests = weeklyTestRepository.findAllByOrderByCreatedAtDesc();
            if (!allTests.isEmpty()) {
                activeOpt = Optional.of(allTests.get(0));
            }
        }

        if (activeOpt.isEmpty()) {
            return ResponseEntity.ok(Collections.emptyMap());
        }

        WeeklyTest activeTest = activeOpt.get();

        // Get logged-in student
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        Optional<Student> studentOpt = studentRepository.findByEmail(email);
        if (studentOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Error: Unauthorized student profile.");
        }
        Student student = studentOpt.get();

        // Check if student has already completed this weekly test
        List<Result> attempts = resultRepository.findByStudentIdAndWeeklyTestId(student.getId(), activeTest.getId());

        Map<String, Object> response = new HashMap<>();

        Map<String, Object> testDetails = new HashMap<>();
        testDetails.put("id", activeTest.getId());
        testDetails.put("week_number", activeTest.getWeekNumber());
        testDetails.put("title", activeTest.getTitle());
        testDetails.put("week_name", activeTest.getWeekName());
        testDetails.put("topic", activeTest.getTopic());
        testDetails.put("description", activeTest.getDescription());
        testDetails.put("duration", activeTest.getDuration());
        testDetails.put("start_time", activeTest.getStartTime());
        testDetails.put("end_time", activeTest.getEndTime());
        testDetails.put("status", activeTest.getStatus());
        testDetails.put("active", activeTest.isActive());

        response.put("weekly_test", testDetails);

        // Get question count for the test
        long linkedCount = questionRepository.countByWeeklyTestId(activeTest.getId());
        int finalQuestionCount;
        if (linkedCount > 0) {
            finalQuestionCount = (int) linkedCount;
        } else {
            List<Question> questions = questionRepository.findByTopic(activeTest.getTopic());
            if (questions.isEmpty()) {
                questions = questionRepository.findByCategory(activeTest.getTopic());
            }
            finalQuestionCount = activeTest.getTotalQuestions() != null && activeTest.getTotalQuestions() > 0 ? activeTest.getTotalQuestions() : questions.size();
        }
        response.put("question_count", finalQuestionCount);

        if (!attempts.isEmpty()) {
            // Student has completed it, return the score and completion details
            Result latestResult = attempts.get(attempts.size() - 1);
            int score = latestResult.getScore();
            int total = latestResult.getTotal() > 0 ? latestResult.getTotal() : finalQuestionCount;
            int percentage = total > 0 ? (int) Math.round(((double) score / total) * 100) : 0;
            String passStatus = percentage >= 50 ? "PASS" : "FAIL";

            response.put("completed", true);
            response.put("score", score);
            response.put("total", total);
            response.put("correct_answers", latestResult.getCorrectAnswers() != null ? latestResult.getCorrectAnswers() : score);
            response.put("wrong_answers", latestResult.getWrongAnswers() != null ? latestResult.getWrongAnswers() : (total - score));
            response.put("percentage", percentage);
            response.put("pass_status", passStatus);
            response.put("time_taken", latestResult.getTimeTaken());
            response.put("completed_date", latestResult.getSubmittedAt());
            response.put("result_id", latestResult.getId());
        } else {
            response.put("completed", false);
        }

        return ResponseEntity.ok(response);
    }

    // Get past/completed (non-active) weekly tests for logged-in student
    @GetMapping("/student/weekly/history")
    @PreAuthorize("hasAuthority('ROLE_STUDENT')")
    public ResponseEntity<?> getCompletedWeeklyTestsHistory() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        Optional<Student> studentOpt = studentRepository.findByEmail(email);
        if (studentOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Error: Unauthorized student profile.");
        }
        Student student = studentOpt.get();

        // 1. Get all student results
        List<Result> studentResults = resultRepository.findByStudentId(student.getId());
        if (studentResults.isEmpty()) {
            return ResponseEntity.ok(Collections.emptyList());
        }

        // 2. Find all non-active (archived/completed) weekly tests
        List<WeeklyTest> nonActiveTests = weeklyTestRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .filter(w -> !w.isActive())
                .collect(Collectors.toList());

        Map<Long, WeeklyTest> nonActiveMap = nonActiveTests.stream()
                .collect(Collectors.toMap(WeeklyTest::getId, w -> w, (w1, w2) -> w1));

        List<Map<String, Object>> historyList = new ArrayList<>();

        // Sort student results newest first
        studentResults.sort((r1, r2) -> {
            if (r1.getSubmittedAt() == null || r2.getSubmittedAt() == null) return 0;
            return r2.getSubmittedAt().compareTo(r1.getSubmittedAt());
        });

        for (Result res : studentResults) {
            WeeklyTest matchedTest = null;
            if (res.getWeeklyTestId() != null && nonActiveMap.containsKey(res.getWeeklyTestId())) {
                matchedTest = nonActiveMap.get(res.getWeeklyTestId());
            } else if (res.getCategory() != null) {
                for (WeeklyTest wt : nonActiveTests) {
                    if (res.getCategory().equalsIgnoreCase(wt.getTopic()) || res.getCategory().equalsIgnoreCase(wt.getWeekName())) {
                        matchedTest = wt;
                        break;
                    }
                }
            }

            // Only include if it belongs to a completed/non-active (archived) weekly test
            if (matchedTest != null) {
                Map<String, Object> map = new HashMap<>();

                Map<String, Object> testDetails = new HashMap<>();
                testDetails.put("id", matchedTest.getId());
                testDetails.put("week_number", matchedTest.getWeekNumber());
                testDetails.put("title", matchedTest.getTitle());
                testDetails.put("week_name", matchedTest.getWeekName());
                testDetails.put("topic", matchedTest.getTopic());
                testDetails.put("description", matchedTest.getDescription());
                testDetails.put("duration", matchedTest.getDuration());
                testDetails.put("start_time", matchedTest.getStartTime());
                testDetails.put("end_time", matchedTest.getEndTime());
                testDetails.put("status", matchedTest.getStatus());
                testDetails.put("active", matchedTest.isActive());

                map.put("weekly_test", testDetails);
                map.put("result_id", res.getId());
                map.put("category", res.getCategory());
                map.put("score", res.getScore());
                map.put("total", res.getTotal());
                map.put("correct_answers", res.getCorrectAnswers() != null ? res.getCorrectAnswers() : res.getScore());
                map.put("wrong_answers", res.getWrongAnswers() != null ? res.getWrongAnswers() : (res.getTotal() - res.getScore()));

                int score = res.getScore();
                int total = res.getTotal();
                int pct = total > 0 ? (int) Math.round(((double) score / total) * 100) : 0;
                map.put("percentage", pct);
                map.put("pass_status", pct >= 50 ? "PASS" : "FAIL");
                map.put("time_taken", res.getTimeTaken());
                map.put("completed_date", res.getSubmittedAt());

                historyList.add(map);
            }
        }

        return ResponseEntity.ok(historyList);
    }
}

