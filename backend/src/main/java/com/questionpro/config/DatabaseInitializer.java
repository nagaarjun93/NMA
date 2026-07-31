package com.questionpro.config;

import com.questionpro.model.Admin;
import com.questionpro.model.Question;
import com.questionpro.repository.AdminRepository;
import com.questionpro.repository.QuestionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.Arrays;
import java.util.Optional;

@Component
public class DatabaseInitializer implements CommandLineRunner {

    @Autowired
    private AdminRepository adminRepository;

    @Autowired
    private QuestionRepository questionRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        // Initialize or update default administrator credentials
        Optional<Admin> existingAdmin = adminRepository.findByUsername("admin");
        if (existingAdmin.isEmpty()) {
            Admin admin = new Admin("admin", passwordEncoder.encode("admin123"));
            adminRepository.save(admin);
            System.out.println(">>> Database initialized with default admin credentials: admin / admin123");
        } else {
            Admin admin = existingAdmin.get();
            admin.setPassword(passwordEncoder.encode("admin123"));
            adminRepository.save(admin);
            System.out.println(">>> Default admin credentials updated: admin / admin123");
        }

        // Initialize question bank if empty
        if (questionRepository.count() == 0) {
            Question q1 = new Question(
                    "Which number should come next in the pattern: 3, 5, 8, 12, 17, ...?",
                    "22",
                    "23",
                    "24",
                    "25",
                    "B",
                    "Logical Reasoning",
                    "Alphabet Test/Letter Series",
                    null
            );

            Question q2 = new Question(
                    "A train runs at a speed of 90 km/hr. What is its speed in meters per second?",
                    "15 m/s",
                    "20 m/s",
                    "25 m/s",
                    "30 m/s",
                    "C",
                    "Quantitative Aptitude",
                    "Problems on Trains/Boats and Streams",
                    null
            );

            Question q3 = new Question(
                    "Choose the word that is most nearly opposite in meaning to 'Benevolent'.",
                    "Kind",
                    "Malevolent",
                    "Generous",
                    "Compassionate",
                    "B",
                    "Verbal Ability",
                    "Grammar & Synonyms",
                    null
            );

            Question q4 = new Question(
                    "In Java programming language, which of the following is NOT a primitive data type?",
                    "int",
                    "boolean",
                    "char",
                    "String",
                    "D",
                    "Technical Aptitude",
                    "Programming Fundamentals",
                    null
            );

            questionRepository.saveAll(Arrays.asList(q1, q2, q3, q4));
            System.out.println(">>> Database seeded with default MCQ aptitude questions.");
        }
    }
}
