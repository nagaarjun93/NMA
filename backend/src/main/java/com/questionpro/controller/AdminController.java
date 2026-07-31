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
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.*;
import java.util.function.Consumer;
import java.util.stream.Collectors;

import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.apache.poi.xwpf.extractor.XWPFWordExtractor;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.apache.poi.hwpf.HWPFDocument;
import org.apache.poi.hwpf.extractor.WordExtractor;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    @Autowired
    private QuestionRepository questionRepository;

    @Autowired
    private ResultRepository resultRepository;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private CategoryDurationRepository categoryDurationRepository;

    @Autowired
    private com.questionpro.repository.WeeklyTestRepository weeklyTestRepository;

    @GetMapping("/questions")
    public ResponseEntity<List<Question>> getAllQuestions(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String topic,
            @RequestParam(required = false, name = "weekly_test_id") Long weeklyTestId) {

        List<Question> questions;
        if (weeklyTestId != null && weeklyTestId > 0) {
            if (search != null && !search.trim().isEmpty()) {
                questions = questionRepository.findByWeeklyTestIdAndQuestionTextContainingIgnoreCase(weeklyTestId, search.trim());
            } else {
                questions = questionRepository.findByWeeklyTestId(weeklyTestId);
            }
        } else if (topic != null && !topic.trim().isEmpty()) {
            if (search != null && !search.trim().isEmpty()) {
                questions = questionRepository.findByTopicIgnoreCaseAndQuestionTextContainingIgnoreCase(topic.trim(), search.trim());
            } else {
                questions = questionRepository.findByTopicIgnoreCase(topic.trim());
            }
        } else if (category != null && !category.trim().isEmpty()) {
            if (search != null && !search.trim().isEmpty()) {
                questions = questionRepository.findByCategoryAndQuestionTextContainingIgnoreCase(category.trim(), search.trim());
            } else {
                questions = questionRepository.findByCategory(category.trim());
            }
        } else if (search != null && !search.trim().isEmpty()) {
            questions = questionRepository.findByQuestionTextContainingIgnoreCase(search.trim());
        } else {
            questions = questionRepository.findAll();
        }
        return ResponseEntity.ok(questions);
    }

    @GetMapping("/questions/{id}")
    public ResponseEntity<?> getQuestionById(@PathVariable Long id) {
        Optional<Question> questionOpt = questionRepository.findById(id);
        if (questionOpt.isPresent()) {
            return ResponseEntity.ok(questionOpt.get());
        }
        return ResponseEntity.notFound().build();
    }

    @PostMapping("/questions/upload-file")
    public ResponseEntity<?> uploadQuestionFile(@RequestParam("file") MultipartFile file) {
        if (file == null || file.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Error: File payload is empty."));
        }
        try {
            String originalName = file.getOriginalFilename();
            String extension = "";
            if (originalName != null && originalName.contains(".")) {
                extension = originalName.substring(originalName.lastIndexOf("."));
            }
            String savedFileName = "qfile_" + UUID.randomUUID().toString() + extension;

            Path uploadDir = Paths.get("uploads").toAbsolutePath().normalize();
            if (!Files.exists(uploadDir)) {
                Files.createDirectories(uploadDir);
            }

            Path targetPath = uploadDir.resolve(savedFileName);
            Files.copy(file.getInputStream(), targetPath, StandardCopyOption.REPLACE_EXISTING);

            Map<String, String> response = new HashMap<>();
            response.put("file_path", "/uploads/" + savedFileName);
            response.put("original_name", originalName);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body(Map.of("message", "Error uploading file to storage: " + e.getMessage()));
        }
    }

    @PostMapping("/questions/manual")
    public ResponseEntity<?> addQuestionManual(@RequestBody Map<String, Object> requestBody) {
        return addQuestion(requestBody);
    }

    @PostMapping("/questions/file-upload")
    public ResponseEntity<?> addQuestionWithFile(@RequestBody Map<String, Object> requestBody) {
        return addQuestion(requestBody);
    }

    @PostMapping("/questions")
    public ResponseEntity<?> addQuestion(@RequestBody Map<String, Object> requestBody) {
        String qText = getField(requestBody, "question_text", "questionText");
        String optA = getField(requestBody, "option_a", "optionA");
        String optB = getField(requestBody, "option_b", "optionB");
        String optC = getField(requestBody, "option_c", "optionC");
        String optD = getField(requestBody, "option_d", "optionD");
        String corrAns = getField(requestBody, "correct_answer", "correctAnswer");
        String category = getField(requestBody, "category");
        String topic = getField(requestBody, "topic");
        String filePath = getField(requestBody, "file_path", "filePath");
        String difficultyLevel = getField(requestBody, "difficulty_level", "difficultyLevel");
        String explanation = getField(requestBody, "explanation");

        boolean hasQText = qText != null && !qText.trim().isEmpty();
        boolean hasFile = filePath != null && !filePath.trim().isEmpty();

        if (!hasQText && !hasFile) {
            return ResponseEntity.badRequest().body(Map.of("message", "Enter question text or attach a supporting file"));
        }

        if (optA == null || optA.trim().isEmpty() || optB == null || optB.trim().isEmpty() ||
            optC == null || optC.trim().isEmpty() || optD == null || optD.trim().isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "All 4 options (A, B, C, D) are required."));
        }
        if (corrAns == null || corrAns.trim().isEmpty()) {
            corrAns = "A";
        }
        if (category == null || category.trim().isEmpty()) {
            category = "Quantitative Aptitude";
        }
        if (topic == null || topic.trim().isEmpty()) {
            topic = "Vedic Math/Simplification";
        }

        Question question = new Question(hasQText ? qText.trim() : "", optA.trim(), optB.trim(), optC.trim(), optD.trim(), corrAns.trim().toUpperCase(), category.trim(), topic.trim(), filePath, difficultyLevel, explanation);

        if (requestBody.containsKey("weekly_test_id") && requestBody.get("weekly_test_id") != null) {
            try {
                Long wId = ((Number) requestBody.get("weekly_test_id")).longValue();
                if (wId > 0) question.setWeeklyTestId(wId);
            } catch (Exception ignored) {}
        } else if (requestBody.containsKey("weeklyTestId") && requestBody.get("weeklyTestId") != null) {
            try {
                Long wId = ((Number) requestBody.get("weeklyTestId")).longValue();
                if (wId > 0) question.setWeeklyTestId(wId);
            } catch (Exception ignored) {}
        }

        Question savedQuestion = questionRepository.save(question);

        if (requestBody.containsKey("duration_minutes") && requestBody.get("duration_minutes") != null) {
            try {
                int durationMinutes = ((Number) requestBody.get("duration_minutes")).intValue();
                if (durationMinutes > 0) {
                    categoryDurationRepository.save(new CategoryDuration(savedQuestion.getCategory(), durationMinutes));
                }
            } catch (Exception e) {
                // ignore
            }
        }

        return ResponseEntity.ok(savedQuestion);
    }

    @PutMapping("/questions/{id}")
    public ResponseEntity<?> updateQuestion(@PathVariable Long id, @RequestBody Map<String, Object> requestBody) {
        Optional<Question> questionOpt = questionRepository.findById(id);
        if (questionOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Question question = questionOpt.get();

        String qText = getField(requestBody, "question_text", "questionText");
        String optA = getField(requestBody, "option_a", "optionA");
        String optB = getField(requestBody, "option_b", "optionB");
        String optC = getField(requestBody, "option_c", "optionC");
        String optD = getField(requestBody, "option_d", "optionD");
        String corrAns = getField(requestBody, "correct_answer", "correctAnswer");
        String category = getField(requestBody, "category");
        String topic = getField(requestBody, "topic");
        String filePath = getField(requestBody, "file_path", "filePath");
        String difficultyLevel = getField(requestBody, "difficulty_level", "difficultyLevel");
        String explanation = getField(requestBody, "explanation");

        boolean hasQText = qText != null && !qText.trim().isEmpty();
        boolean hasFile = (filePath != null && !filePath.trim().isEmpty()) || (question.getFilePath() != null && !question.getFilePath().trim().isEmpty());

        if (!hasQText && !hasFile) {
            return ResponseEntity.badRequest().body(Map.of("message", "Enter question text or attach a supporting file"));
        }

        if (qText != null) question.setQuestionText(qText.trim());
        if (optA != null && !optA.trim().isEmpty()) question.setOptionA(optA.trim());
        if (optB != null && !optB.trim().isEmpty()) question.setOptionB(optB.trim());
        if (optC != null && !optC.trim().isEmpty()) question.setOptionC(optC.trim());
        if (optD != null && !optD.trim().isEmpty()) question.setOptionD(optD.trim());
        if (corrAns != null && !corrAns.trim().isEmpty()) question.setCorrectAnswer(corrAns.trim().toUpperCase());
        if (category != null && !category.trim().isEmpty()) question.setCategory(category.trim());
        if (topic != null && !topic.trim().isEmpty()) question.setTopic(topic.trim());
        if (filePath != null) question.setFilePath(filePath.trim());
        if (difficultyLevel != null) question.setDifficultyLevel(difficultyLevel.trim());
        if (explanation != null) question.setExplanation(explanation.trim());

        if (requestBody.containsKey("weekly_test_id")) {
            Object idObj = requestBody.get("weekly_test_id");
            if (idObj != null) {
                try {
                    question.setWeeklyTestId(((Number) idObj).longValue());
                } catch (Exception ignored) {}
            } else {
                question.setWeeklyTestId(null);
            }
        }

        Question updatedQuestion = questionRepository.save(question);
        return ResponseEntity.ok(updatedQuestion);
    }

    @DeleteMapping("/questions/{id}")
    public ResponseEntity<?> deleteQuestion(@PathVariable Long id) {
        Optional<Question> questionOpt = questionRepository.findById(id);
        if (questionOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        questionRepository.delete(questionOpt.get());
        Map<String, String> response = new HashMap<>();
        response.put("message", "Question removed successfully.");
        return ResponseEntity.ok(response);
    }



    @PostMapping("/questions/upload-csv")
    public ResponseEntity<?> uploadCSV(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "duration_minutes", required = false) Integer durationMinutes,
            @RequestParam(value = "weekly_test_id", required = false) Long weeklyTestId) {

        if (file.isEmpty()) {
            return ResponseEntity.badRequest().body("Error: Empty file upload payload.");
        }

        List<Question> questionsList = new ArrayList<>();
        Set<String> categoriesInCsv = new LinkedHashSet<>();

        try (BufferedReader reader = new BufferedReader(
                new InputStreamReader(file.getInputStream(), StandardCharsets.UTF_8))) {

            String line;
            boolean isHeader = true;

            while ((line = reader.readLine()) != null) {
                if (line.trim().isEmpty()) {
                    continue;
                }

                if (isHeader) {
                    isHeader = false;
                    continue;
                }

                String[] data = line.split(",(?=(?:[^\"]*\"[^\"]*\")*[^\"]*$)");

                if (data.length >= 6) {
                    String questionText = cleanQuotes(data[0]);
                    String optionA = cleanQuotes(data[1]);
                    String optionB = cleanQuotes(data[2]);
                    String optionC = cleanQuotes(data[3]);
                    String optionD = cleanQuotes(data[4]);
                    String correctAnswer = cleanQuotes(data[5]).trim();
                    String categoryVal = data.length >= 7 ? cleanQuotes(data[6]).trim() : "Quantitative Aptitude";
                    String topicVal = data.length >= 8 ? cleanQuotes(data[7]).trim() : categoryVal;

                    Question question = new Question(questionText, optionA, optionB, optionC, optionD, correctAnswer, categoryVal, topicVal, null);
                    if (weeklyTestId != null && weeklyTestId > 0) {
                        question.setWeeklyTestId(weeklyTestId);
                    }
                    questionsList.add(question);
                    if (!categoryVal.isEmpty()) {
                        categoriesInCsv.add(categoryVal);
                    }
                }
            }

            if (!questionsList.isEmpty()) {
                questionRepository.saveAll(questionsList);
            }

            if (durationMinutes != null && durationMinutes > 0) {
                for (String cat : categoriesInCsv) {
                    categoryDurationRepository.save(new CategoryDuration(cat, durationMinutes));
                }
            }

            Map<String, String> response = new HashMap<>();
            response.put("message", "Successfully imported " + questionsList.size() + " questions from CSV.");
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error: CSV parse issue. Details: " + e.getMessage());
        }
    }

    @Autowired
    private com.questionpro.service.DocumentParserService documentParserService;

    @PostMapping("/questions/parse-file")
    public ResponseEntity<?> parseQuestionFile(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "category", required = false, defaultValue = "Quantitative Aptitude") String category,
            @RequestParam(value = "topic", required = false, defaultValue = "Vedic Math/Simplification") String topic) {

        if (file == null || file.isEmpty()) {
            return ResponseEntity.badRequest().body("Error: File payload is empty.");
        }

        try {
            com.questionpro.service.DocumentParserService.ParseResult parseResult =
                    documentParserService.parseDocument(file, category, topic);
            return ResponseEntity.ok(parseResult);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body("Error parsing document file: " + e.getMessage());
        }
    }

    @PostMapping("/questions/save-bulk")
    public ResponseEntity<?> saveBulkQuestions(@RequestBody List<Question> questions) {
        if (questions == null || questions.isEmpty()) {
            return ResponseEntity.badRequest().body("Error: No questions provided for bulk save.");
        }

        try {
            List<Question> saved = questionRepository.saveAll(questions);
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Successfully saved " + saved.size() + " question(s) into database.");
            response.put("count", saved.size());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body("Error saving bulk questions: " + e.getMessage());
        }
    }

    @GetMapping("/results")
    public ResponseEntity<?> getAllResults() {
        List<Result> results = resultRepository.findAllByOrderBySubmittedAtDesc();

        List<Map<String, Object>> responseList = results.stream().map(result -> {
            Map<String, Object> map = new HashMap<>();
            map.put("id", result.getId());
            map.put("category", result.getCategory());
            map.put("score", result.getScore());
            map.put("total", result.getTotal());
            map.put("submittedAt", result.getSubmittedAt());
            map.put("marked", result.isMarked());
            map.put("weeklyTestId", result.getWeeklyTestId());

            Student s = result.getStudent();
            Map<String, Object> studentMap = new HashMap<>();
            studentMap.put("id", s.getId());
            studentMap.put("name", s.getName());
            studentMap.put("email", s.getEmail());
            studentMap.put("phone", s.getPhone());
            map.put("student", studentMap);

            return map;
        }).toList();

        return ResponseEntity.ok(responseList);
    }

    @GetMapping("/results/not-attempted")
    public ResponseEntity<?> getStudentsNotAttemptedCurrentWeek(
            @RequestParam(name = "weekly_test_id", required = false) Long weeklyTestId) {

        Optional<com.questionpro.model.WeeklyTest> targetTestOpt;
        if (weeklyTestId != null && weeklyTestId > 0) {
            targetTestOpt = weeklyTestRepository.findById(weeklyTestId);
        } else {
            targetTestOpt = weeklyTestRepository.findFirstByActiveTrueOrderByCreatedAtDesc();
        }

        if (targetTestOpt.isEmpty()) {
            return ResponseEntity.ok(Collections.emptyList());
        }

        com.questionpro.model.WeeklyTest activeTest = targetTestOpt.get();
        Long activeTestId = activeTest.getId();
        String activeTopic = activeTest.getTopic();
        String activeWeekName = activeTest.getWeekName();

        List<Student> allStudents = studentRepository.findAll();
        List<Result> allResults = resultRepository.findAll();

        Set<Long> attemptedStudentIds = new HashSet<>();
        for (Result r : allResults) {
            if (r.getStudent() == null) continue;
            boolean matchesTest = false;
            if (r.getWeeklyTestId() != null && r.getWeeklyTestId().equals(activeTestId)) {
                matchesTest = true;
            } else if (r.getCategory() != null && (r.getCategory().equalsIgnoreCase(activeTopic) || r.getCategory().equalsIgnoreCase(activeWeekName))) {
                matchesTest = true;
            }
            if (matchesTest) {
                attemptedStudentIds.add(r.getStudent().getId());
            }
        }

        List<Map<String, Object>> notAttemptedList = new ArrayList<>();
        for (Student s : allStudents) {
            if (!attemptedStudentIds.contains(s.getId())) {
                Map<String, Object> map = new HashMap<>();
                map.put("id", s.getId());
                map.put("name", s.getName());
                map.put("email", s.getEmail());
                map.put("phone", s.getPhone());
                map.put("courseName", s.getCourseName());
                map.put("trainerName", s.getTrainerName());
                map.put("activeTestId", activeTestId);
                map.put("activeTestTitle", activeTest.getTitle() != null ? activeTest.getTitle() : activeWeekName);
                notAttemptedList.add(map);
            }
        }

        return ResponseEntity.ok(notAttemptedList);
    }

    @PutMapping("/results/{id}/mark")
    public ResponseEntity<?> updateResultMarkStatus(@PathVariable Long id, @RequestBody(required = false) Map<String, Object> body) {
        Optional<Result> resultOpt = resultRepository.findById(id);
        if (resultOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Result result = resultOpt.get();
        boolean newMarkedState;

        if (body != null && body.containsKey("marked")) {
            Object val = body.get("marked");
            if (val instanceof Boolean b) {
                newMarkedState = b;
            } else if (val != null) {
                newMarkedState = Boolean.parseBoolean(val.toString());
            } else {
                newMarkedState = !result.isMarked();
            }
        } else {
            newMarkedState = !result.isMarked();
        }

        result.setMarked(newMarkedState);
        resultRepository.save(result);

        Map<String, Object> response = new HashMap<>();
        response.put("message", "Result mark status updated successfully");
        response.put("id", result.getId());
        response.put("marked", result.isMarked());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/results/{id}/details")
    public ResponseEntity<?> getResultDetails(@PathVariable Long id) {
        Optional<Result> resultOpt = resultRepository.findById(id);
        if (resultOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Result result = resultOpt.get();
        Student student = result.getStudent();

        Map<String, String> studentAnswers = new HashMap<>();
        String answersJson = result.getAnswersJson();
        if (answersJson != null && !answersJson.isEmpty() && !answersJson.equals("{}")) {
            String content = answersJson.substring(1, answersJson.length() - 1);
            if (!content.isEmpty()) {
                String[] pairs = content.split(",(?=(?:[^\"]*\"[^\"]*\")*[^\"]*$)");
                for (String pair : pairs) {
                    String[] kv = pair.split(":", 2);
                    if (kv.length == 2) {
                        String key = kv[0].trim().replaceAll("^\"|\"$", "");
                        String value = kv[1].trim().replaceAll("^\"|\"$", "");
                        studentAnswers.put(key, value);
                    }
                }
            }
        }

        List<Question> questions = questionRepository.findByCategory(result.getCategory());
        if (questions.isEmpty()) {
            questions = questionRepository.findByTopicIgnoreCase(result.getCategory());
        }

        List<Map<String, Object>> questionAnalysis = new ArrayList<>();
        for (Question q : questions) {
            Map<String, Object> qMap = new HashMap<>();
            qMap.put("questionId", q.getId());
            qMap.put("questionText", q.getQuestionText());
            qMap.put("optionA", q.getOptionA());
            qMap.put("optionB", q.getOptionB());
            qMap.put("optionC", q.getOptionC());
            qMap.put("optionD", q.getOptionD());
            qMap.put("correctAnswer", q.getCorrectAnswer());
            qMap.put("filePath", q.getFilePath());

            String studentAnswer = studentAnswers.get(String.valueOf(q.getId()));
            qMap.put("studentAnswer", studentAnswer != null ? studentAnswer : "NOT_ANSWERED");

            boolean isCorrect = studentAnswer != null && studentAnswer.equalsIgnoreCase(q.getCorrectAnswer());
            qMap.put("isCorrect", isCorrect);

            questionAnalysis.add(qMap);
        }

        Map<String, Object> response = new HashMap<>();
        response.put("id", result.getId());
        response.put("category", result.getCategory());
        response.put("score", result.getScore());
        response.put("total", result.getTotal());
        response.put("submittedAt", result.getSubmittedAt());

        Map<String, Object> studentMap = new HashMap<>();
        studentMap.put("id", student.getId());
        studentMap.put("name", student.getName());
        studentMap.put("email", student.getEmail());
        studentMap.put("phone", student.getPhone());
        response.put("student", studentMap);

        response.put("questions", questionAnalysis);

        return ResponseEntity.ok(response);
    }

    @GetMapping("/students")
    public ResponseEntity<?> getAllStudents() {
        List<Student> students = studentRepository.findAll();

        List<Map<String, Object>> responseList = students.stream().map(s -> {
            Map<String, Object> map = new HashMap<>();
            map.put("id", s.getId());
            map.put("name", s.getName());
            map.put("email", s.getEmail());
            map.put("phone", s.getPhone());
            return map;
        }).toList();

        return ResponseEntity.ok(responseList);
    }

    @GetMapping("/students/management")
    public ResponseEntity<?> getStudentsManagement(
            @RequestParam(required = false, defaultValue = "") String search,
            @RequestParam(required = false, defaultValue = "") String status,
            @RequestParam(required = false, defaultValue = "0") int page,
            @RequestParam(required = false, defaultValue = "10") int size) {

        List<Student> students = studentRepository.findAll();

        List<Map<String, Object>> list = students.stream()
            .filter(s -> {
                if (status != null && !status.isEmpty()) {
                    return status.equalsIgnoreCase(s.getStatus());
                }
                return true;
            })
            .filter(s -> {
                if (search != null && !search.isEmpty()) {
                    String query = search.toLowerCase();
                    boolean nameMatch = s.getName() != null && s.getName().toLowerCase().contains(query);
                    boolean emailMatch = s.getEmail() != null && s.getEmail().toLowerCase().contains(query);
                    boolean courseMatch = s.getCourseName() != null && s.getCourseName().toLowerCase().contains(query);
                    boolean trainerMatch = s.getTrainerName() != null && s.getTrainerName().toLowerCase().contains(query);
                    return nameMatch || emailMatch || courseMatch || trainerMatch;
                }
                return true;
            })
            .map(s -> {
                Map<String, Object> map = new HashMap<>();
                map.put("id", s.getId());
                map.put("name", s.getName());
                map.put("email", s.getEmail());
                map.put("phone", s.getPhone());
                map.put("course_name", s.getCourseName());
                map.put("trainer_name", s.getTrainerName());
                map.put("register_date", s.getRegisterDate());
                map.put("last_login", s.getLastLogin());
                map.put("status", s.getStatus());

                List<Result> results = resultRepository.findByStudentId(s.getId());
                map.put("total_exams", results.size());

                double avgScore = 0.0;
                int maxScore = 0;
                int maxScoreTotal = 0;

                if (!results.isEmpty()) {
                    double sumPercentage = 0.0;
                    for (Result r : results) {
                        double percentage = r.getTotal() > 0 ? (r.getScore() * 100.0 / r.getTotal()) : 0.0;
                        sumPercentage += percentage;
                        if (r.getScore() > maxScore || (r.getScore() == maxScore && r.getTotal() > maxScoreTotal)) {
                            maxScore = r.getScore();
                            maxScoreTotal = r.getTotal();
                        }
                    }
                    avgScore = sumPercentage / results.size();
                }

                map.put("average_score", Math.round(avgScore * 10.0) / 10.0);
                map.put("highest_score", maxScore);
                map.put("highest_score_total", maxScoreTotal);

                return map;
            })
            .collect(Collectors.toList());

        int totalElements = list.size();
        int totalPages = (int) Math.ceil((double) totalElements / size);
        int start = page * size;
        int end = Math.min(start + size, totalElements);

        List<Map<String, Object>> paginatedList = new ArrayList<>();
        if (start < totalElements) {
            paginatedList = list.subList(start, end);
        }

        Map<String, Object> response = new HashMap<>();
        response.put("students", paginatedList);
        response.put("total_elements", totalElements);
        response.put("total_pages", totalPages);
        response.put("current_page", page);

        return ResponseEntity.ok(response);
    }

    @GetMapping("/students/{id}/details")
    public ResponseEntity<?> getStudentDetails(@PathVariable Long id) {
        Optional<Student> studentOpt = studentRepository.findById(id);
        if (studentOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        Student student = studentOpt.get();

        List<Result> results = resultRepository.findByStudentId(id);

        Map<String, List<Result>> categoryGroups = results.stream()
                .collect(Collectors.groupingBy(Result::getCategory));

        List<Map<String, Object>> categoryStats = new ArrayList<>();
        for (Map.Entry<String, List<Result>> entry : categoryGroups.entrySet()) {
            String category = entry.getKey();
            List<Result> catResults = entry.getValue();

            double sumScore = 0.0;
            int maxScore = 0;
            int maxScoreTotal = 0;
            for (Result r : catResults) {
                sumScore += r.getScore();
                if (r.getScore() > maxScore) {
                    maxScore = r.getScore();
                    maxScoreTotal = r.getTotal();
                }
            }

            Map<String, Object> catMap = new HashMap<>();
            catMap.put("category", category);
            catMap.put("total_attempts", catResults.size());
            catMap.put("average_marks", Math.round((sumScore / catResults.size()) * 10.0) / 10.0);
            catMap.put("highest_marks", maxScore);
            catMap.put("highest_marks_total", maxScoreTotal);

            categoryStats.add(catMap);
        }

        List<Student> allStudents = studentRepository.findAll();
        List<Map.Entry<Long, Double>> studentMaxScores = new ArrayList<>();
        for (Student s : allStudents) {
            List<Result> sResults = resultRepository.findByStudentId(s.getId());
            double maxPercentage = 0.0;
            for (Result r : sResults) {
                double pct = r.getTotal() > 0 ? (r.getScore() * 100.0 / r.getTotal()) : 0.0;
                if (pct > maxPercentage) {
                    maxPercentage = pct;
                }
            }
            studentMaxScores.add(new AbstractMap.SimpleEntry<>(s.getId(), maxPercentage));
        }

        studentMaxScores.sort((a, b) -> Double.compare(b.getValue(), a.getValue()));

        int rank = -1;
        for (int i = 0; i < studentMaxScores.size(); i++) {
            if (studentMaxScores.get(i).getKey().equals(id)) {
                rank = i + 1;
                break;
            }
        }

        List<Map<String, Object>> examHistory = results.stream().map(r -> {
            Map<String, Object> map = new HashMap<>();
            map.put("id", r.getId());
            map.put("exam_date", r.getSubmittedAt());
            map.put("category", r.getCategory());
            map.put("score", r.getScore());
            map.put("total", r.getTotal());
            map.put("percentage", r.getTotal() > 0 ? Math.round((r.getScore() * 100.0 / r.getTotal()) * 10.0) / 10.0 : 0.0);
            map.put("time_taken", r.getTimeTaken());
            map.put("correct_answers", r.getCorrectAnswers());
            map.put("wrong_answers", r.getWrongAnswers());
            return map;
        }).collect(Collectors.toList());

        int totalAttempts = results.size();
        double overallAverage = 0.0;
        int overallHighest = 0;
        int overallHighestTotal = 0;

        if (totalAttempts > 0) {
            double sumPercentage = 0.0;
            for (Result r : results) {
                double pct = r.getTotal() > 0 ? (r.getScore() * 100.0 / r.getTotal()) : 0.0;
                sumPercentage += pct;
                if (r.getScore() > overallHighest) {
                    overallHighest = r.getScore();
                    overallHighestTotal = r.getTotal();
                }
            }
            overallAverage = sumPercentage / totalAttempts;
        }

        Map<String, Object> detail = new HashMap<>();
        detail.put("id", student.getId());
        detail.put("name", student.getName());
        detail.put("email", student.getEmail());
        detail.put("phone", student.getPhone());
        detail.put("course_name", student.getCourseName());
        detail.put("trainer_name", student.getTrainerName());
        detail.put("register_date", student.getRegisterDate());
        detail.put("last_login", student.getLastLogin());
        detail.put("status", student.getStatus());

        detail.put("total_attempts", totalAttempts);
        detail.put("average_marks", Math.round(overallAverage * 10.0) / 10.0);
        detail.put("highest_marks", overallHighest);
        detail.put("highest_marks_total", overallHighestTotal);
        detail.put("leaderboard_rank", rank != -1 ? rank : "N/A");
        detail.put("recent_login", student.getLastLogin());

        detail.put("exam_history", examHistory);
        detail.put("category_scores", categoryStats);

        return ResponseEntity.ok(detail);
    }

    @PutMapping("/students/{id}/status")
    public ResponseEntity<?> updateStudentStatus(@PathVariable Long id, @RequestBody Map<String, String> requestBody) {
        Optional<Student> studentOpt = studentRepository.findById(id);
        if (studentOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        String newStatus = requestBody.get("status");
        if (newStatus == null || newStatus.isEmpty()) {
            return ResponseEntity.badRequest().body("Error: Status field is required.");
        }

        Student student = studentOpt.get();
        student.setStatus(newStatus.toUpperCase());
        Student updatedStudent = studentRepository.save(student);

        Map<String, Object> map = new HashMap<>();
        map.put("id", updatedStudent.getId());
        map.put("name", updatedStudent.getName());
        map.put("email", updatedStudent.getEmail());
        map.put("phone", updatedStudent.getPhone());
        map.put("status", updatedStudent.getStatus());

        return ResponseEntity.ok(map);
    }

    private String getField(Map<String, Object> map, String... keys) {
        for (String key : keys) {
            if (map.containsKey(key) && map.get(key) != null) {
                String val = String.valueOf(map.get(key));
                if (!val.trim().isEmpty()) {
                    return val;
                }
            }
        }
        return null;
    }

    private String cleanQuotes(String text) {
        if (text == null) return "";
        text = text.trim();
        if (text.startsWith("\"") && text.endsWith("\"")) {
            text = text.substring(1, text.length() - 1);
        }
        return text.replace("\"\"", "\"");
    }

    @PostMapping("/questions/upload-document")
    public ResponseEntity<?> uploadQuestionDocument(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "category", required = false) String category,
            @RequestParam(value = "topic", required = false) String topic) {

        if (file == null || file.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Validation Error: Please select a file to upload."));
        }
        if (category == null || category.trim().isEmpty()) {
            category = "Quantitative Aptitude";
        }
        if (topic == null || topic.trim().isEmpty()) {
            topic = "Vedic Math/Simplification";
        }

        try {
            com.questionpro.service.DocumentParserService.ParseResult parseResult =
                    documentParserService.parseDocument(file, category.trim(), topic.trim());

            if (parseResult.getQuestions() == null || parseResult.getQuestions().isEmpty()) {
                String errorMsg = (parseResult.getErrors() != null && !parseResult.getErrors().isEmpty())
                        ? parseResult.getErrors().get(0)
                        : "Validation Error: No valid questions found in document. Ensure questions follow the required format with 4 options.";
                return ResponseEntity.badRequest().body(Map.of("message", errorMsg));
            }

            List<Question> savedQuestions = questionRepository.saveAll(parseResult.getQuestions());

            Map<String, Object> res = new HashMap<>();
            res.put("message", "Successfully imported " + savedQuestions.size() + " question(s) from document.");
            res.put("count", savedQuestions.size());
            return ResponseEntity.ok(res);

        } catch (IllegalArgumentException valErr) {
            return ResponseEntity.badRequest().body(Map.of("message", valErr.getMessage()));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body(Map.of("message", "Failed to parse document: " + e.getMessage()));
        }
    }

    private String extractTextFromMultipartFile(MultipartFile file) throws Exception {
        String originalName = file.getOriginalFilename() != null ? file.getOriginalFilename().toLowerCase() : "";
        if (originalName.endsWith(".pdf")) {
            try (PDDocument pdDoc = PDDocument.load(file.getInputStream())) {
                PDFTextStripper stripper = new PDFTextStripper();
                return stripper.getText(pdDoc);
            }
        } else if (originalName.endsWith(".docx")) {
            try (XWPFDocument docx = new XWPFDocument(file.getInputStream());
                 XWPFWordExtractor extractor = new XWPFWordExtractor(docx)) {
                return extractor.getText();
            }
        } else if (originalName.endsWith(".doc")) {
            try (HWPFDocument doc = new HWPFDocument(file.getInputStream());
                 WordExtractor extractor = new WordExtractor(doc)) {
                return extractor.getText();
            }
        } else {
            return new String(file.getBytes(), StandardCharsets.UTF_8);
        }
    }

    private static class DocQuestionBuilder {
        String questionText;
        String optionA;
        String optionB;
        String optionC;
        String optionD;
        String answerRaw;
        String explanation;

        void flushSection(String section, StringBuilder buf) {
            if (section == null || buf == null) return;
            String val = buf.toString().trim();
            switch (section) {
                case "Q": this.questionText = val; break;
                case "A": this.optionA = val; break;
                case "B": this.optionB = val; break;
                case "C": this.optionC = val; break;
                case "D": this.optionD = val; break;
                case "ANS": this.answerRaw = val; break;
                case "EXP": this.explanation = val; break;
            }
        }
    }

    private List<Question> parseDocumentQuestions(String rawText, String category, String topic) throws Exception {
        if (rawText == null || rawText.trim().isEmpty()) {
            throw new IllegalArgumentException("Validation Error: The uploaded document is empty.");
        }

        String cleanText = rawText.replace("\r\n", "\n").replace("\r", "\n");
        String[] blocks = cleanText.split("(?:(?m)^-{3,}\\s*$|\\n{2,}(?=Question\\s*:)|\\n{2,}(?=Q\\s*:))");

        List<Question> parsedQuestions = new ArrayList<>();
        int questionIndex = 0;

        for (String block : blocks) {
            String trimmedBlock = block.trim();
            if (trimmedBlock.isEmpty()) continue;

            questionIndex++;

            DocQuestionBuilder builder = new DocQuestionBuilder();
            String[] lines = trimmedBlock.split("\n");

            String currentSec = null;
            StringBuilder buf = new StringBuilder();

            for (String line : lines) {
                String lineTrimmed = line.trim();
                String lower = lineTrimmed.toLowerCase();

                if (lower.startsWith("question:") || lower.startsWith("question :") || lower.startsWith("q:")) {
                    builder.flushSection(currentSec, buf);
                    currentSec = "Q";
                    buf = new StringBuilder();
                    int idx = line.indexOf(':');
                    if (idx != -1 && idx < line.length() - 1) buf.append(line.substring(idx + 1).trim());
                } else if (lower.startsWith("option a:") || lower.startsWith("option a :") || lower.startsWith("option a") || lower.startsWith("a:")) {
                    builder.flushSection(currentSec, buf);
                    currentSec = "A";
                    buf = new StringBuilder();
                    int idx = line.indexOf(':');
                    if (idx != -1 && idx < line.length() - 1) buf.append(line.substring(idx + 1).trim());
                } else if (lower.startsWith("option b:") || lower.startsWith("option b :") || lower.startsWith("option b") || lower.startsWith("b:")) {
                    builder.flushSection(currentSec, buf);
                    currentSec = "B";
                    buf = new StringBuilder();
                    int idx = line.indexOf(':');
                    if (idx != -1 && idx < line.length() - 1) buf.append(line.substring(idx + 1).trim());
                } else if (lower.startsWith("option c:") || lower.startsWith("option c :") || lower.startsWith("option c") || lower.startsWith("c:")) {
                    builder.flushSection(currentSec, buf);
                    currentSec = "C";
                    buf = new StringBuilder();
                    int idx = line.indexOf(':');
                    if (idx != -1 && idx < line.length() - 1) buf.append(line.substring(idx + 1).trim());
                } else if (lower.startsWith("option d:") || lower.startsWith("option d :") || lower.startsWith("option d") || lower.startsWith("d:")) {
                    builder.flushSection(currentSec, buf);
                    currentSec = "D";
                    buf = new StringBuilder();
                    int idx = line.indexOf(':');
                    if (idx != -1 && idx < line.length() - 1) buf.append(line.substring(idx + 1).trim());
                } else if (lower.startsWith("answer:") || lower.startsWith("answer :") || lower.startsWith("correct answer:")) {
                    builder.flushSection(currentSec, buf);
                    currentSec = "ANS";
                    buf = new StringBuilder();
                    int idx = line.indexOf(':');
                    if (idx != -1 && idx < line.length() - 1) buf.append(line.substring(idx + 1).trim());
                } else if (lower.startsWith("explanation:") || lower.startsWith("explanation :")) {
                    builder.flushSection(currentSec, buf);
                    currentSec = "EXP";
                    buf = new StringBuilder();
                    int idx = line.indexOf(':');
                    if (idx != -1 && idx < line.length() - 1) buf.append(line.substring(idx + 1).trim());
                } else if (currentSec != null) {
                    if (buf.length() > 0) buf.append("\n");
                    buf.append(line);
                }
            }
            builder.flushSection(currentSec, buf);

            if (builder.questionText == null || builder.questionText.trim().isEmpty()) {
                throw new IllegalArgumentException("Validation Error (Question #" + questionIndex + "): Question text is missing.");
            }
            if (builder.optionA == null || builder.optionA.trim().isEmpty()) {
                throw new IllegalArgumentException("Validation Error (Question #" + questionIndex + "): Option A is missing.");
            }
            if (builder.optionB == null || builder.optionB.trim().isEmpty()) {
                throw new IllegalArgumentException("Validation Error (Question #" + questionIndex + "): Option B is missing.");
            }
            if (builder.optionC == null || builder.optionC.trim().isEmpty()) {
                throw new IllegalArgumentException("Validation Error (Question #" + questionIndex + "): Option C is missing.");
            }
            if (builder.optionD == null || builder.optionD.trim().isEmpty()) {
                throw new IllegalArgumentException("Validation Error (Question #" + questionIndex + "): Option D is missing.");
            }
            if (builder.answerRaw == null || builder.answerRaw.trim().isEmpty()) {
                throw new IllegalArgumentException("Validation Error (Question #" + questionIndex + "): Answer is missing.");
            }

            String normAnswer = normalizeAnswerKey(builder.answerRaw);
            if (normAnswer == null) {
                throw new IllegalArgumentException("Validation Error (Question #" + questionIndex + "): Answer must be Option A, Option B, Option C, or Option D.");
            }

            Question q = new Question(
                builder.questionText.trim(),
                builder.optionA.trim(),
                builder.optionB.trim(),
                builder.optionC.trim(),
                builder.optionD.trim(),
                normAnswer,
                category,
                topic,
                null,
                null,
                builder.explanation != null ? builder.explanation.trim() : null
            );
            parsedQuestions.add(q);
        }

        if (parsedQuestions.isEmpty()) {
            throw new IllegalArgumentException("Validation Error: No questions found in document matching the required format.");
        }

        return parsedQuestions;
    }

    private String normalizeAnswerKey(String raw) {
        if (raw == null) return null;
        String clean = raw.trim().toUpperCase();
        if (clean.equals("A") || clean.equals("OPTION A") || clean.equals("OPTIONA") || clean.startsWith("OPTION A")) return "A";
        if (clean.equals("B") || clean.equals("OPTION B") || clean.equals("OPTIONB") || clean.startsWith("OPTION B")) return "B";
        if (clean.equals("C") || clean.equals("OPTION C") || clean.equals("OPTIONC") || clean.startsWith("OPTION C")) return "C";
        if (clean.equals("D") || clean.equals("OPTION D") || clean.equals("OPTIOND") || clean.startsWith("OPTION D")) return "D";
        return null;
    }
}
