package com.questionpro.controller;

import com.questionpro.model.Admin;
import com.questionpro.model.Student;
import com.questionpro.model.OtpVerification;
import com.questionpro.repository.AdminRepository;
import com.questionpro.repository.StudentRepository;
import com.questionpro.repository.OtpVerificationRepository;
import com.questionpro.security.JwtTokenUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;
import java.util.Random;

@RestController
@RequestMapping("/api")
public class AuthController {

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private JwtTokenUtil jwtTokenUtil;

    @Autowired
    private UserDetailsService userDetailsService;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private AdminRepository adminRepository;

    @Autowired
    private OtpVerificationRepository otpVerificationRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @PostMapping("/students/register")
    public ResponseEntity<?> registerStudent(@RequestBody Student student) {
        if (studentRepository.findByEmail(student.getEmail()).isPresent()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Error: Email address is already in use!"));
        }
        
        // Encrypt the student's password
        student.setPassword(passwordEncoder.encode(student.getPassword()));
        Student savedStudent = studentRepository.save(student);
        
        // Remove password hash from response for safety
        savedStudent.setPassword(null);
        return ResponseEntity.ok(savedStudent);
    }

    @PostMapping("/students/login")
    public ResponseEntity<?> loginStudent(@RequestBody Map<String, String> loginRequest) {
        String email = loginRequest.get("email");
        String password = loginRequest.get("password");

        try {
            authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(email, password));
        } catch (Exception e) {
            return ResponseEntity.status(401).body(Map.of("message", "Error: Invalid email or password"));
        }

        final UserDetails userDetails = userDetailsService.loadUserByUsername(email);
        final String token = jwtTokenUtil.generateToken(userDetails);

        Optional<Student> studentOpt = studentRepository.findByEmail(email);
        if (studentOpt.isPresent()) {
            Student student = studentOpt.get();
            if ("BLOCKED".equalsIgnoreCase(student.getStatus())) {
                return ResponseEntity.status(403).body(Map.of("message", "Error: Your student profile has been blocked. Please contact the administrator."));
            }
            // Record last login time
            student.setLastLogin(LocalDateTime.now());
            studentRepository.save(student);

            Map<String, Object> response = new HashMap<>();
            response.put("token", token);
            
            Map<String, Object> studentInfo = new HashMap<>();
            studentInfo.put("id", student.getId());
            studentInfo.put("name", student.getName());
            studentInfo.put("email", student.getEmail());
            response.put("student", studentInfo);

            return ResponseEntity.ok(response);
        }

        return ResponseEntity.status(500).body(Map.of("message", "Error: Database mismatch"));
    }

    @PostMapping("/admin/login")
    public ResponseEntity<?> loginAdmin(@RequestBody Map<String, String> loginRequest) {
        String username = loginRequest.get("username");
        String password = loginRequest.get("password");

        try {
            authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(username, password));
        } catch (Exception e) {
            System.err.println("Admin login failed for " + username + ": " + e.getMessage());
            return ResponseEntity.status(401).body(Map.of("message", "Error: Invalid administrator credentials"));
        }

        final UserDetails userDetails = userDetailsService.loadUserByUsername(username);
        final String token = jwtTokenUtil.generateToken(userDetails);

        Map<String, String> response = new HashMap<>();
        response.put("token", token);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/students/forgot-password/request")
    @Transactional
    public ResponseEntity<?> requestPasswordResetOtp(@RequestBody Map<String, String> request) {
        String email = request.get("email");
        if (email == null || email.trim().isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Error: Email address is required."));
        }

        Optional<Student> studentOpt = studentRepository.findByEmail(email);
        if (studentOpt.isEmpty()) {
            return ResponseEntity.status(404).body(Map.of("message", "Error: No student account registered with this email address."));
        }

        // Generate 6-digit random OTP
        String otp = String.format("%06d", new Random().nextInt(1000000));
        LocalDateTime expiryTime = LocalDateTime.now().plusMinutes(5); // 5 minutes expiration

        // Remove previous OTP request if any
        otpVerificationRepository.deleteByEmail(email);

        OtpVerification otpVerification = new OtpVerification(email, otp, expiryTime);
        otpVerificationRepository.save(otpVerification);

        // System out for debugging and local developer verification
        System.out.println("--- SECURE PASSWORD RESET REQUEST ---");
        System.out.println("Email: " + email);
        System.out.println("OTP Code: " + otp);
        System.out.println("Expiry: " + expiryTime);
        System.out.println("-------------------------------------");

        Map<String, String> response = new HashMap<>();
        response.put("message", "A 6-digit passcode has been sent to your email. (Please retrieve it from backend console)");
        // In local development, return the OTP directly for mock verification convenience
        response.put("debugOtp", otp);

        return ResponseEntity.ok(response);
    }

    @PostMapping("/students/forgot-password/verify")
    @Transactional
    public ResponseEntity<?> verifyPasswordResetOtp(@RequestBody Map<String, String> request) {
        String email = request.get("email");
        String otp = request.get("otp");
        String newPassword = request.get("password");

        if (email == null || otp == null || newPassword == null || email.isEmpty() || otp.isEmpty() || newPassword.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Error: Email, OTP code, and new password are required."));
        }

        Optional<OtpVerification> otpOpt = otpVerificationRepository.findByEmail(email);
        if (otpOpt.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Error: Invalid or expired reset request. Please request a new OTP."));
        }

        OtpVerification otpVerification = otpOpt.get();
        if (!otpVerification.getOtp().equals(otp)) {
            return ResponseEntity.badRequest().body(Map.of("message", "Error: Invalid verification OTP code."));
        }

        if (LocalDateTime.now().isAfter(otpVerification.getExpiryTime())) {
            otpVerificationRepository.delete(otpVerification);
            return ResponseEntity.badRequest().body(Map.of("message", "Error: The OTP code has expired. Please request a new one."));
        }

        // Update student password
        Optional<Student> studentOpt = studentRepository.findByEmail(email);
        if (studentOpt.isPresent()) {
            Student student = studentOpt.get();
            student.setPassword(passwordEncoder.encode(newPassword));
            studentRepository.save(student);

            // Clean up verification log
            otpVerificationRepository.delete(otpVerification);

            Map<String, String> response = new HashMap<>();
            response.put("message", "Your password has been updated successfully.");
            return ResponseEntity.ok(response);
        }

        return ResponseEntity.status(500).body(Map.of("message", "Error: Corresponding student profile was not found."));
    }
}
