# QuestionPro - Complete React + Spring Boot Stack

We have successfully built both the React (Vite) frontend and the Spring Boot (REST API + JPA + Security + JWT) backend for the **QuestionPro** online aptitude exam system.

---

## 📂 Core Folder Structure

The project has been split into two clean components inside the workspace `C:\Users\NAGA ARJUN\Documents\NMA`:
```
NMA/
├── NMA/                      <-- React (Vite) Frontend
│   ├── src/
│   │   ├── components/      <-- Navbar, ProtectedRoute, ScoreSummary, QuestionCard
│   │   ├── context/         <-- AuthContext (in-memory JWT)
│   │   ├── pages/           <-- student/ (Home, Login, Exam, Result) & admin/ (Dashboard, CRUD)
│   │   ├── services/        <-- api.js (Axios), authService, examService, adminService
│   │   └── App.jsx          <-- React Router v6 mapping
│   ├── .env                 <-- VITE_API_BASE_URL=http://localhost:8080
│   └── package.json
│
└── backend/                  <-- Spring Boot REST API Backend (Gradle 9.5)
    ├── src/main/java/com/questionpro/
    │   ├── config/          <-- DatabaseInitializer (Auto-seeds Admin & questions)
    │   ├── controller/      <-- AuthController, ExamController, AdminController
    │   ├── model/           <-- Student, Admin, Question, Result (JPA Entities)
    │   ├── repository/      <-- JpaRepository interfaces
    │   ├── security/        <-- JwtTokenUtil, SecurityConfig, JwtRequestFilter
    │   └── BackendApplication.java
    └── src/main/resources/
        └── application.properties <-- MySQL connection & JWT settings
```

---

## ⚙️ Spring Boot Backend Features

1. **JPA Hibernate ORM**: Automatically maps database models to your MySQL server.
2. **Database Auto-Seeder** ([DatabaseInitializer.java](file:///C:/Users/NAGA%20ARJUN/Documents/NMA/backend/src/main/java/com/questionpro/config/DatabaseInitializer.java)):
   - Configures a default admin account on startup: **username: `admin` / password: `admin123`**.
   - Seeds sample aptitude questions across logical, quantitative, verbal, and technical sections.
3. **JWT Authentication**: Protects student results and administrator CRUD consoles via interceptors.
4. **CORS Enabled**: Configured globally in Spring Security to support incoming queries from the Vite client (`http://localhost:5173`).
5. **CSV Parser**: Custom regex-based CSV reader capable of importing files with comma and quotation escapes securely.
6. **Student Client Security**: Filters questions to mask `correct_answer` before exposing endpoints to student pages.

---

## 🧪 Validation & Compilation Results

### 1. Frontend Build
- **Command**: `npm run build` inside `NMA/NMA`
- **Result**: Compiled in **2.57 seconds** generating production-ready bundles.

### 2. Backend Build
- **Command**: `.\gradlew build -x test` inside `NMA/backend`
- **Result**: Compiled with Java 25 targeting Java 21 compatibility. **BUILD SUCCESSFUL in 3m 40s**.

---

## 🚀 Running the Stack Locally

### Step 1: Set Up MySQL Database
Create a MySQL database schema named `questionpro`. Ensure your MySQL server is running on port 3306.
If you have a different username or password, update the variables inside [application.properties](file:///C:/Users/NAGA%20ARJUN/Documents/NMA/backend/src/main/resources/application.properties):
```properties
spring.datasource.username=root
spring.datasource.password=root
```

### Step 2: Start the Spring Boot Backend
Open a terminal in the `backend/` directory and execute:
```bash
.\gradlew bootRun
```
*The server will boot on `http://localhost:8080` and auto-initialize tables and mock questions.*

### Step 3: Start the React Frontend
Open another terminal in the `NMA/NMA` directory and execute:
```bash
npm run dev
```
*Open `http://localhost:5173` in your browser to access the application.*
