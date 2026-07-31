package com.questionpro.controller;

import com.questionpro.model.*;
import com.questionpro.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.stream.Collectors;

@RestController
public class MockTestController {

    @Autowired
    private MockQuestionRepository mockQuestionRepository;

    @Autowired
    private MockSettingsRepository mockSettingsRepository;

    @Autowired
    private StudentMockAccessRepository studentMockAccessRepository;

    @Autowired
    private MockResultRepository mockResultRepository;

    @Autowired
    private StudentRepository studentRepository;

    // Helper to get authenticated student
    private Student getAuthenticatedStudent() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()) return null;
        String email = auth.getName();
        return studentRepository.findByEmail(email).orElse(null);
    }

    // Helper to clean CSV quotes
    private String cleanQuotes(String text) {
        if (text == null) return "";
        String s = text.trim();
        if (s.startsWith("\"") && s.endsWith("\"") && s.length() >= 2) {
            s = s.substring(1, s.length() - 1).replace("\"\"", "\"");
        }
        return s.trim();
    }

    // =========================================================================
    // ADMIN ENDPOINTS
    // =========================================================================

    /**
     * CSV Upload for Mock Test questions only.
     * Validates CSV format (min 6 columns: question_text, option_a-d, correct_answer).
     */
    @PostMapping("/api/admin/mock/questions/upload-csv")
    public ResponseEntity<?> uploadMockCSV(@RequestParam("file") MultipartFile file) {
        if (file == null || file.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Validation Error: Selected CSV file is empty."));
        }

        List<MockQuestion> newQuestions = new ArrayList<>();
        int lineNumber = 0;

        try (BufferedReader reader = new BufferedReader(new InputStreamReader(file.getInputStream(), StandardCharsets.UTF_8))) {
            String line;
            boolean isHeader = true;

            while ((line = reader.readLine()) != null) {
                lineNumber++;
                if (line.trim().isEmpty()) continue;

                if (isHeader) {
                    isHeader = false;
                    if (line.toLowerCase().contains("question") || line.toLowerCase().contains("option")) {
                        continue;
                    }
                }

                String[] data = line.split(",(?=(?:[^\"]*\"[^\"]*\")*[^\"]*$)");
                if (data.length < 6) {
                    return ResponseEntity.badRequest().body(Map.of("message", 
                        "CSV Format Error (Line " + lineNumber + "): Must contain at least 6 mandatory columns (question_text, option_a, option_b, option_c, option_d, correct_answer)."));
                }

                String qText = cleanQuotes(data[0]);
                String optA = cleanQuotes(data[1]);
                String optB = cleanQuotes(data[2]);
                String optC = cleanQuotes(data[3]);
                String optD = cleanQuotes(data[4]);
                String corr = cleanQuotes(data[5]).trim().toUpperCase();
                String category = data.length >= 7 && !cleanQuotes(data[6]).trim().isEmpty() ? cleanQuotes(data[6]).trim() : "Mock Test";
                String topic = data.length >= 8 && !cleanQuotes(data[7]).trim().isEmpty() ? cleanQuotes(data[7]).trim() : "General Aptitude";

                if (qText.isEmpty() || optA.isEmpty() || optB.isEmpty() || optC.isEmpty() || optD.isEmpty()) {
                    return ResponseEntity.badRequest().body(Map.of("message", 
                        "CSV Format Error (Line " + lineNumber + "): Question text or options (A-D) cannot be blank."));
                }

                if (!corr.equals("A") && !corr.equals("B") && !corr.equals("C") && !corr.equals("D")) {
                    corr = "A";
                }

                MockQuestion mq = new MockQuestion(qText, optA, optB, optC, optD, corr, category, topic);
                newQuestions.add(mq);
            }

            if (newQuestions.isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("message", "Validation Error: No valid questions found in CSV file."));
            }

            List<MockQuestion> saved = mockQuestionRepository.saveAll(newQuestions);

            Map<String, Object> response = new HashMap<>();
            response.put("message", "Mock Test Questions Uploaded Successfully.");
            response.put("count", saved.size());
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body(Map.of("message", "CSV Processing Error: " + e.getMessage()));
        }
    }

    /**
     * Get all Mock Test Questions.
     */
    @GetMapping("/api/admin/mock/questions")
    public ResponseEntity<?> getMockQuestions() {
        List<MockQuestion> questions = mockQuestionRepository.findAllByOrderByIdAsc();
        return ResponseEntity.ok(questions);
    }

    /**
     * Edit a Mock Test Question.
     */
    @PutMapping("/api/admin/mock/questions/{id}")
    public ResponseEntity<?> updateMockQuestion(@PathVariable("id") Long id, @RequestBody MockQuestion updated) {
        return mockQuestionRepository.findById(id).map(existing -> {
            if (updated.getQuestionText() != null && !updated.getQuestionText().trim().isEmpty()) {
                existing.setQuestionText(updated.getQuestionText().trim());
            }
            if (updated.getOptionA() != null) existing.setOptionA(updated.getOptionA().trim());
            if (updated.getOptionB() != null) existing.setOptionB(updated.getOptionB().trim());
            if (updated.getOptionC() != null) existing.setOptionC(updated.getOptionC().trim());
            if (updated.getOptionD() != null) existing.setOptionD(updated.getOptionD().trim());
            if (updated.getCorrectAnswer() != null) existing.setCorrectAnswer(updated.getCorrectAnswer().trim().toUpperCase());
            if (updated.getCategory() != null) existing.setCategory(updated.getCategory().trim());
            if (updated.getTopic() != null) existing.setTopic(updated.getTopic().trim());

            MockQuestion saved = mockQuestionRepository.save(existing);
            return ResponseEntity.ok(saved);
        }).orElse(ResponseEntity.notFound().build());
    }

    /**
     * Delete a Mock Test Question.
     */
    @DeleteMapping("/api/admin/mock/questions/{id}")
    public ResponseEntity<?> deleteMockQuestion(@PathVariable("id") Long id) {
        if (mockQuestionRepository.existsById(id)) {
            mockQuestionRepository.deleteById(id);
            return ResponseEntity.ok(Map.of("message", "Mock question deleted successfully."));
        }
        return ResponseEntity.notFound().build();
    }

    /**
     * Get Mock Test Settings (Passing Marks & Test Duration).
     */
    @GetMapping("/api/admin/mock/settings")
    public ResponseEntity<?> getMockSettings() {
        MockSettings settings = mockSettingsRepository.findFirstByOrderByIdAsc()
                .orElseGet(() -> mockSettingsRepository.save(new MockSettings(35, 45)));
        return ResponseEntity.ok(settings);
    }

    @RequestMapping(value = {"/api/admin/mock/settings", "/api/admin/mock-config"}, method = {RequestMethod.POST, RequestMethod.PUT})
    public ResponseEntity<?> updateMockSettings(@RequestBody Map<String, Object> body) {
        int passingMarks = 35;
        if (body.containsKey("pass_mark")) {
            passingMarks = Integer.parseInt(body.get("pass_mark").toString());
        } else if (body.containsKey("passing_marks")) {
            passingMarks = Integer.parseInt(body.get("passing_marks").toString());
        }

        int durationMinutes = body.containsKey("duration_minutes") ? Integer.parseInt(body.get("duration_minutes").toString()) : 45;

        MockSettings settings = mockSettingsRepository.findFirstByOrderByIdAsc()
                .orElse(new MockSettings());
        settings.setPassingMarks(passingMarks);
        settings.setDurationMinutes(durationMinutes);

        MockSettings saved = mockSettingsRepository.save(settings);
        return ResponseEntity.ok(saved);
    }

    /**
     * Batch enable/disable Mock Test Access for selected students.
     * Endpoint: PUT /api/admin/students/mock-access (or POST /api/admin/mock/access)
     * Body: { student_ids: [...], allowed: true }
     */
    @RequestMapping(value = {"/api/admin/students/mock-access", "/api/admin/mock/access"}, method = {RequestMethod.PUT, RequestMethod.POST})
    public ResponseEntity<?> updateStudentMockAccess(@RequestBody Map<String, Object> body) {
        List<?> rawStudentIds = (List<?>) body.get("student_ids");
        Boolean allowedObj = body.containsKey("allowed") 
                ? (Boolean) body.get("allowed") 
                : (body.containsKey("access_enabled") ? (Boolean) body.get("access_enabled") : true);
        boolean allowed = allowedObj != null ? allowedObj : true;

        if (rawStudentIds == null || rawStudentIds.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Validation Error: Please select at least one student."));
        }

        List<Long> studentIds = rawStudentIds.stream()
                .map(id -> Long.valueOf(id.toString()))
                .collect(Collectors.toList());

        for (Long studentId : studentIds) {
            // Update student record
            studentRepository.findById(studentId).ifPresent(s -> {
                s.setMockTestAllowed(allowed);
                studentRepository.save(s);
            });
            // Update StudentMockAccess table
            StudentMockAccess access = studentMockAccessRepository.findByStudentId(studentId)
                    .orElse(new StudentMockAccess(studentId, allowed));
            access.setAccessEnabled(allowed);
            studentMockAccessRepository.save(access);
        }

        Map<String, Object> response = new HashMap<>();
        response.put("message", "Successfully updated Mock Test access for " + studentIds.size() + " student(s).");
        response.put("allowed", allowed);
        response.put("access_enabled", allowed);
        response.put("mock_test_allowed", allowed);
        return ResponseEntity.ok(response);
    }

    /**
     * Get all student mock test access permissions list.
     */
    @GetMapping("/api/admin/mock/access")
    public ResponseEntity<?> getAllStudentMockAccess() {
        List<StudentMockAccess> list = studentMockAccessRepository.findAll();
        Map<Long, Boolean> accessMap = list.stream()
                .collect(Collectors.toMap(StudentMockAccess::getStudentId, StudentMockAccess::isAccessEnabled));
        return ResponseEntity.ok(accessMap);
    }

    // =========================================================================
    // STUDENT ENDPOINTS
    // =========================================================================

    /**
     * Check if logged-in student has mock access enabled and whether they have already attempted.
     */
    @GetMapping("/api/student/mock/access")
    public ResponseEntity<?> checkStudentMockAccess() {
        Student student = getAuthenticatedStudent();
        if (student == null) {
            return ResponseEntity.status(401).body(Map.of("message", "Unauthorized access."));
        }

        boolean accessEnabled = student.isMockTestAllowed() || studentMockAccessRepository.findByStudentId(student.getId())
                .map(StudentMockAccess::isAccessEnabled)
                .orElse(false);

        boolean hasAttempted = mockResultRepository.existsByStudentId(student.getId());

        Map<String, Object> res = new HashMap<>();
        res.put("access_enabled", accessEnabled);
        res.put("mock_test_allowed", accessEnabled);
        res.put("has_attempted", hasAttempted);
        return ResponseEntity.ok(res);
    }

    /**
     * Get Mock Test exam questions and settings for student attempt.
     */
    @GetMapping("/api/student/mock/exam")
    public ResponseEntity<?> getMockExamData() {
        Student student = getAuthenticatedStudent();
        if (student == null) {
            return ResponseEntity.status(401).body(Map.of("message", "Unauthorized access."));
        }

        boolean accessEnabled = student.isMockTestAllowed() || studentMockAccessRepository.findByStudentId(student.getId())
                .map(StudentMockAccess::isAccessEnabled)
                .orElse(false);

        if (!accessEnabled) {
            return ResponseEntity.status(403).body(Map.of("message", "You are not eligible for the Mock Test."));
        }

        boolean hasAttempted = mockResultRepository.existsByStudentId(student.getId());
        if (hasAttempted) {
            return ResponseEntity.badRequest().body(Map.of("message", "You have already completed the Mock Test. Multiple attempts are not allowed."));
        }

        List<MockQuestion> questions = mockQuestionRepository.findAllByOrderByIdAsc();
        MockSettings settings = mockSettingsRepository.findFirstByOrderByIdAsc()
                .orElseGet(() -> new MockSettings(35, 45));

        Map<String, Object> response = new HashMap<>();
        response.put("questions", questions);
        response.put("settings", settings);
        return ResponseEntity.ok(response);
    }

    /**
     * Grade student Mock Test attempt and record result.
     */
    @PostMapping("/api/student/mock/submit")
    public ResponseEntity<?> submitMockTest(@RequestBody Map<String, Object> payload) {
        Student student = getAuthenticatedStudent();
        if (student == null) {
            return ResponseEntity.status(401).body(Map.of("message", "Unauthorized access."));
        }

        boolean accessEnabled = student.isMockTestAllowed() || studentMockAccessRepository.findByStudentId(student.getId())
                .map(StudentMockAccess::isAccessEnabled)
                .orElse(false);

        if (!accessEnabled) {
            return ResponseEntity.status(403).body(Map.of("message", "You are not eligible for the Mock Test."));
        }

        boolean hasAttempted = mockResultRepository.existsByStudentId(student.getId());
        if (hasAttempted) {
            Optional<MockResult> existingResult = mockResultRepository.findFirstByStudentIdOrderBySubmittedAtDesc(student.getId());
            return ResponseEntity.ok(existingResult.orElse(null));
        }

        Map<String, String> answers = (Map<String, String>) payload.get("answers");
        if (answers == null) answers = new HashMap<>();

        long timeTaken = 0;
        if (payload.containsKey("time_taken")) {
            timeTaken = Long.parseLong(payload.get("time_taken").toString());
        }

        List<MockQuestion> questions = mockQuestionRepository.findAllByOrderByIdAsc();
        MockSettings settings = mockSettingsRepository.findFirstByOrderByIdAsc()
                .orElseGet(() -> new MockSettings(35, 45));

        int correctCount = 0;
        int wrongCount = 0;
        int total = questions.size();

        for (MockQuestion q : questions) {
            String studentAns = answers.get(q.getId().toString());
            if (studentAns != null && studentAns.equalsIgnoreCase(q.getCorrectAnswer())) {
                correctCount++;
            } else if (studentAns != null && !studentAns.trim().isEmpty()) {
                wrongCount++;
            }
        }

        int score = correctCount;
        double percentage = total > 0 ? ((double) score / total) * 100.0 : 0.0;
        String passStatus = (score >= settings.getPassingMarks()) ? "PASS" : "FAIL";

        MockResult result = new MockResult(student, score, total, correctCount, wrongCount, passStatus, Math.round(percentage * 100.0) / 100.0, timeTaken);
        MockResult savedResult = mockResultRepository.save(result);

        return ResponseEntity.ok(savedResult);
    }

    /**
     * Get completed Mock Test result for logged-in student.
     */
    @GetMapping("/api/student/mock/result")
    public ResponseEntity<?> getStudentMockResult() {
        Student student = getAuthenticatedStudent();
        if (student == null) {
            return ResponseEntity.status(401).body(Map.of("message", "Unauthorized access."));
        }

        Optional<MockResult> resultOpt = mockResultRepository.findFirstByStudentIdOrderBySubmittedAtDesc(student.getId());
        if (resultOpt.isPresent()) {
            return ResponseEntity.ok(resultOpt.get());
        } else {
            return ResponseEntity.notFound().build();
        }
    }
}
