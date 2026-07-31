package com.questionpro.model;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.time.LocalDateTime;

@Entity
@Table(name = "students")
public class Student {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private String name;
    
    @Column(unique = true, nullable = false)
    private String email;
    
    private String password;
    private String phone;

    @Column(name = "course_name")
    @JsonProperty("course_name")
    private String courseName;

    @Column(name = "trainer_name")
    @JsonProperty("trainer_name")
    private String trainerName;

    @Column(name = "register_date")
    @JsonProperty("register_date")
    private LocalDateTime registerDate;

    @Column(name = "last_login")
    @JsonProperty("last_login")
    private LocalDateTime lastLogin;

    @Column(name = "status")
    @JsonProperty("status")
    private String status = "ACTIVE";

    @Column(name = "mock_test_allowed")
    @JsonProperty("mock_test_allowed")
    private Boolean mockTestAllowed = false;



    @PrePersist
    protected void onCreate() {
        registerDate = LocalDateTime.now();
        if (status == null) {
            status = "ACTIVE";
        }
    }

    public Student() {}

    public Student(String name, String email, String password, String phone) {
        this.name = name;
        this.email = email;
        this.password = password;
        this.phone = phone;
    }

    public Student(String name, String email, String password, String phone, String courseName, String trainerName) {
        this.name = name;
        this.email = email;
        this.password = password;
        this.phone = phone;
        this.courseName = courseName;
        this.trainerName = trainerName;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    
    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }
    
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getCourseName() { return courseName; }
    public void setCourseName(String courseName) { this.courseName = courseName; }

    public String getTrainerName() { return trainerName; }
    public void setTrainerName(String trainerName) { this.trainerName = trainerName; }

    public LocalDateTime getRegisterDate() { return registerDate; }
    public void setRegisterDate(LocalDateTime registerDate) { this.registerDate = registerDate; }

    public LocalDateTime getLastLogin() { return lastLogin; }
    public void setLastLogin(LocalDateTime lastLogin) { this.lastLogin = lastLogin; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public Boolean getMockTestAllowed() { return mockTestAllowed != null ? mockTestAllowed : false; }
    public boolean isMockTestAllowed() { return Boolean.TRUE.equals(mockTestAllowed); }
    public void setMockTestAllowed(Boolean mockTestAllowed) { this.mockTestAllowed = mockTestAllowed; }
}
