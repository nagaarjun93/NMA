package com.questionpro.service;

import com.questionpro.model.Question;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.apache.poi.hwpf.HWPFDocument;
import org.apache.poi.hwpf.extractor.WordExtractor;
import org.apache.poi.xwpf.extractor.XWPFWordExtractor;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.BufferedReader;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class DocumentParserService {

    public static class ParseResult {
        private List<Question> questions = new ArrayList<>();
        private int totalParsedCount = 0;
        private int validCount = 0;
        private int skippedCount = 0;
        private List<String> errors = new ArrayList<>();

        public List<Question> getQuestions() { return questions; }
        public void setQuestions(List<Question> questions) { this.questions = questions; }

        public int getTotalParsedCount() { return totalParsedCount; }
        public void setTotalParsedCount(int totalParsedCount) { this.totalParsedCount = totalParsedCount; }

        public int getValidCount() { return validCount; }
        public void setValidCount(int validCount) { this.validCount = validCount; }

        public int getSkippedCount() { return skippedCount; }
        public void setSkippedCount(int skippedCount) { this.skippedCount = skippedCount; }

        public List<String> getErrors() { return errors; }
        public void setErrors(List<String> errors) { this.errors = errors; }
    }

    public ParseResult parseDocument(MultipartFile file, String category, String topic) throws Exception {
        String fileName = file.getOriginalFilename() != null ? file.getOriginalFilename().toLowerCase() : "";

        if (fileName.endsWith(".csv")) {
            return parseCsv(file, category, topic);
        }

        String rawText = extractTextFromFile(file, fileName);
        return parseTextToQuestions(rawText, category, topic);
    }

    private String extractTextFromFile(MultipartFile file, String fileName) throws Exception {
        try (InputStream is = file.getInputStream()) {
            if (fileName.endsWith(".pdf")) {
                try (PDDocument pdfDoc = PDDocument.load(is)) {
                    PDFTextStripper stripper = new PDFTextStripper();
                    return stripper.getText(pdfDoc);
                }
            } else if (fileName.endsWith(".docx")) {
                try (XWPFDocument docx = new XWPFDocument(is);
                     XWPFWordExtractor extractor = new XWPFWordExtractor(docx)) {
                    return extractor.getText();
                }
            } else if (fileName.endsWith(".doc")) {
                try (HWPFDocument doc = new HWPFDocument(is);
                     WordExtractor extractor = new WordExtractor(doc)) {
                    return extractor.getText();
                }
            } else {
                // Default UTF-8 reader for plain text or unknown
                StringBuilder sb = new StringBuilder();
                try (BufferedReader reader = new BufferedReader(new InputStreamReader(is, StandardCharsets.UTF_8))) {
                    String line;
                    while ((line = reader.readLine()) != null) {
                        sb.append(line).append("\n");
                    }
                }
                return sb.toString();
            }
        }
    }

    private ParseResult parseCsv(MultipartFile file, String category, String topic) throws Exception {
        ParseResult result = new ParseResult();
        List<Question> questions = new ArrayList<>();

        try (BufferedReader reader = new BufferedReader(new InputStreamReader(file.getInputStream(), StandardCharsets.UTF_8))) {
            String line;
            boolean isHeader = true;
            int lineNumber = 0;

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
                result.setTotalParsedCount(result.getTotalParsedCount() + 1);

                if (data.length >= 6) {
                    String qText = cleanQuotes(data[0]);
                    String optA = cleanQuotes(data[1]);
                    String optB = cleanQuotes(data[2]);
                    String optC = cleanQuotes(data[3]);
                    String optD = cleanQuotes(data[4]);
                    String corr = cleanQuotes(data[5]).trim().toUpperCase();
                    String catVal = data.length >= 7 && !cleanQuotes(data[6]).trim().isEmpty() ? cleanQuotes(data[6]).trim() : category;
                    String topVal = data.length >= 8 && !cleanQuotes(data[7]).trim().isEmpty() ? cleanQuotes(data[7]).trim() : topic;

                    if (qText.isEmpty() || optA.isEmpty() || optB.isEmpty() || optC.isEmpty() || optD.isEmpty()) {
                        result.setSkippedCount(result.getSkippedCount() + 1);
                        result.getErrors().add("CSV Line " + lineNumber + ": Skipped due to missing question or option text.");
                        continue;
                    }

                    if (!corr.equals("A") && !corr.equals("B") && !corr.equals("C") && !corr.equals("D")) {
                        corr = "A";
                    }

                    Question q = new Question(qText, optA, optB, optC, optD, corr, catVal, topVal, null);
                    questions.add(q);
                    result.setValidCount(result.getValidCount() + 1);
                } else {
                    result.setSkippedCount(result.getSkippedCount() + 1);
                    result.getErrors().add("CSV Line " + lineNumber + ": Less than 6 mandatory columns found.");
                }
            }
        }

        result.setQuestions(questions);
        return result;
    }

    private ParseResult parseTextToQuestions(String fullText, String category, String topic) {
        ParseResult result = new ParseResult();
        List<Question> questions = new ArrayList<>();

        if (fullText == null || fullText.trim().isEmpty()) {
            result.getErrors().add("Empty document content.");
            return result;
        }

        // Normalize non-breaking spaces and newlines
        String text = fullText.replace("\u00A0", " ").replace("\r\n", "\n").replace("\r", "\n");
        String[] lines = text.split("\n");

        Pattern qPattern = Pattern.compile("^(?i)(?:question|q|num|#)\\s*\\d*[:.)-]?\\s*(.*)$|^(?i)\\d+[:.)-]\\s*(.*)$");
        Pattern ansPattern = Pattern.compile("^(?i)(correct\\s+)?ans(wer)?[:.-]?", Pattern.CASE_INSENSITIVE);

        List<List<String>> questionBlocks = new ArrayList<>();
        List<String> currentBlock = new ArrayList<>();

        for (String line : lines) {
            String trimmed = line.trim();
            if (trimmed.startsWith("---") || trimmed.startsWith("===")) {
                if (!currentBlock.isEmpty()) {
                    questionBlocks.add(new ArrayList<>(currentBlock));
                    currentBlock.clear();
                }
                continue;
            }

            // Check if line looks like a new question starting marker e.g. "Question 1:", "Question:", "Q1.", "1."
            boolean isNewQuestionHeader = qPattern.matcher(trimmed).matches();

            if (isNewQuestionHeader) {
                if (!currentBlock.isEmpty()) {
                    questionBlocks.add(new ArrayList<>(currentBlock));
                    currentBlock.clear();
                }
            }

            if (!trimmed.isEmpty()) {
                currentBlock.add(trimmed);
            }
        }

        if (!currentBlock.isEmpty()) {
            questionBlocks.add(currentBlock);
        }

        result.setTotalParsedCount(questionBlocks.size());

        int blockIndex = 0;
        for (List<String> block : questionBlocks) {
            blockIndex++;
            ParsedBlock parsed = parseSingleBlock(block, category, topic);
            if (parsed.isValid()) {
                questions.add(parsed.getQuestion());
                result.setValidCount(result.getValidCount() + 1);
            } else {
                result.setSkippedCount(result.getSkippedCount() + 1);
                result.getErrors().add("Validation Error (Question #" + blockIndex + "): " + parsed.getErrorMessage());
            }
        }

        result.setQuestions(questions);
        return result;
    }

    private boolean hasAnswerLine(List<String> lines, Pattern ansPattern) {
        for (String l : lines) {
            if (ansPattern.matcher(l).find()) return true;
        }
        return false;
    }

    private static class ParsedBlock {
        private Question question;
        private boolean valid;
        private String errorMessage;

        public ParsedBlock(Question question) {
            this.question = question;
            this.valid = true;
        }

        public ParsedBlock(String errorMessage) {
            this.valid = false;
            this.errorMessage = errorMessage;
        }

        public Question getQuestion() { return question; }
        public boolean isValid() { return valid; }
        public String getErrorMessage() { return errorMessage; }
    }

    private ParsedBlock parseSingleBlock(
            List<String> lines,
            String category,
            String topic) {

        StringBuilder qTextSb = new StringBuilder();
        Map<String, String> options = new LinkedHashMap<>();
        String correctAnswer = null;
        StringBuilder explanationSb = new StringBuilder();

        enum State { QUESTION, OPT_A, OPT_B, OPT_C, OPT_D, ANSWER, EXPLANATION, NONE }
        State currentState = State.NONE;

        Pattern qHeaderPattern = Pattern.compile("^(?i)(question|q|num|#)\\s*(\\d+)[:.]?\\s*(.*)$");
        Pattern qLabelOnlyPattern = Pattern.compile("^(?i)question[:.]?\\s*(.*)$");
        Pattern optHeaderPattern = Pattern.compile("^(?i)(option\\s+)?([A-D])\\s*[:.)-]?\\s*(.*)$");
        Pattern ansHeaderPattern = Pattern.compile("^(?i)(correct\\s+)?ans(wer)?[:.-]?\\s*(.*)$");
        Pattern expHeaderPattern = Pattern.compile("^(?i)exp(lanation)?[:.-]?\\s*(.*)$");

        for (String rawLine : lines) {
            String line = rawLine.trim();
            if (line.isEmpty()) continue;

            // Check if line is Answer header
            Matcher ansMatcher = ansHeaderPattern.matcher(line);
            if (ansMatcher.matches()) {
                String val = ansMatcher.group(3).trim();
                Matcher keyMatcher = Pattern.compile("(?i)([A-D])").matcher(val);
                if (keyMatcher.find()) {
                    correctAnswer = keyMatcher.group(1).toUpperCase();
                    currentState = State.NONE;
                } else {
                    currentState = State.ANSWER;
                }
                continue;
            }

            // Check if line is Explanation header
            Matcher expMatcher = expHeaderPattern.matcher(line);
            if (expMatcher.matches()) {
                String val = expMatcher.group(2).trim();
                if (!val.isEmpty()) {
                    explanationSb.append(val).append(" ");
                }
                currentState = State.EXPLANATION;
                continue;
            }

            // Check if line is Option header (Option A: / A) / A. / Option A)
            Matcher optMatcher = optHeaderPattern.matcher(line);
            if (optMatcher.matches()) {
                String key = optMatcher.group(2).toUpperCase();
                String val = optMatcher.group(3).trim();
                if (!val.isEmpty()) {
                    options.put(key, val);
                    currentState = State.NONE;
                } else {
                    if (key.equals("A")) currentState = State.OPT_A;
                    else if (key.equals("B")) currentState = State.OPT_B;
                    else if (key.equals("C")) currentState = State.OPT_C;
                    else if (key.equals("D")) currentState = State.OPT_D;
                }
                continue;
            }

            // Check if line is Question header e.g. "Question 1: What is..." or "Question:"
            Matcher qHeaderMatcher = qHeaderPattern.matcher(line);
            Matcher qLabelMatcher = qLabelOnlyPattern.matcher(line);
            if (qHeaderMatcher.matches()) {
                String val = qHeaderMatcher.group(3).trim();
                if (!val.isEmpty()) {
                    qTextSb.append(val).append(" ");
                }
                currentState = State.QUESTION;
                continue;
            } else if (qLabelMatcher.matches()) {
                String val = qLabelMatcher.group(1).trim();
                if (!val.isEmpty()) {
                    qTextSb.append(val).append(" ");
                }
                currentState = State.QUESTION;
                continue;
            }

            // Process based on currentState if line is value for header
            switch (currentState) {
                case OPT_A:
                    options.put("A", line);
                    currentState = State.NONE;
                    break;
                case OPT_B:
                    options.put("B", line);
                    currentState = State.NONE;
                    break;
                case OPT_C:
                    options.put("C", line);
                    currentState = State.NONE;
                    break;
                case OPT_D:
                    options.put("D", line);
                    currentState = State.NONE;
                    break;
                case ANSWER:
                    Matcher keyMatcher = Pattern.compile("(?i)([A-D])").matcher(line);
                    if (keyMatcher.find()) {
                        correctAnswer = keyMatcher.group(1).toUpperCase();
                    }
                    currentState = State.NONE;
                    break;
                case EXPLANATION:
                    explanationSb.append(line).append(" ");
                    break;
                case QUESTION:
                    qTextSb.append(line).append(" ");
                    break;
                case NONE:
                    if (options.isEmpty()) {
                        qTextSb.append(line).append(" ");
                    }
                    break;
            }
        }

        String questionText = qTextSb.toString().trim();
        if (questionText.isEmpty()) {
            return new ParsedBlock("Question text is missing.");
        }

        // Validate 4 options
        if (!options.containsKey("A") || options.get("A").trim().isEmpty()) {
            return new ParsedBlock("Option A is missing.");
        }
        if (!options.containsKey("B") || options.get("B").trim().isEmpty()) {
            return new ParsedBlock("Option B is missing.");
        }
        if (!options.containsKey("C") || options.get("C").trim().isEmpty()) {
            return new ParsedBlock("Option C is missing.");
        }
        if (!options.containsKey("D") || options.get("D").trim().isEmpty()) {
            return new ParsedBlock("Option D is missing.");
        }

        if (correctAnswer == null || (!correctAnswer.equals("A") && !correctAnswer.equals("B") && !correctAnswer.equals("C") && !correctAnswer.equals("D"))) {
            correctAnswer = "A"; // Default fallback
        }

        String explanation = explanationSb.toString().trim();

        Question q = new Question(
                questionText,
                options.get("A").trim(),
                options.get("B").trim(),
                options.get("C").trim(),
                options.get("D").trim(),
                correctAnswer,
                category != null ? category : "Quantitative Aptitude",
                topic != null ? topic : "Vedic Math/Simplification",
                null,
                "Medium",
                explanation.isEmpty() ? null : explanation
        );

        return new ParsedBlock(q);
    }

    private String cleanQuotes(String value) {
        if (value == null) return "";
        String s = value.trim();
        if (s.startsWith("\"") && s.endsWith("\"") && s.length() >= 2) {
            s = s.substring(1, s.length() - 1).replace("\"\"", "\"");
        }
        return s.trim();
    }
}
