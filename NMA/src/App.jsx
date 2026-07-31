import React, { Suspense, lazy } from 'react';
import { Routes, Route } from 'react-router-dom';

// Global Header Component
import Navbar from './components/Navbar';

// Protection Guards
import StudentProtectedRoute from './components/StudentProtectedRoute';
import AdminProtectedRoute from './components/AdminProtectedRoute';

// Lazy Load Student Portal Pages
const Home = lazy(() => import('./pages/student/Home'));
const StudentLogin = lazy(() => import('./pages/student/StudentLogin'));
const StudentRegister = lazy(() => import('./pages/student/StudentRegister'));
const StudentForgotPassword = lazy(() => import('./pages/student/StudentForgotPassword'));
const CategorySelect = lazy(() => import('./pages/student/CategorySelect'));
const Exam = lazy(() => import('./pages/student/Exam'));
const Result = lazy(() => import('./pages/student/Result'));
const Leaderboard = lazy(() => import('./pages/student/Leaderboard'));
const TopicQuestionsView = lazy(() => import('./pages/student/TopicQuestionsView'));
const PreviousTests = lazy(() => import('./pages/student/PreviousTests'));
const StudentMockExam = lazy(() => import('./pages/student/StudentMockExam'));
const StudentMockResult = lazy(() => import('./pages/student/StudentMockResult'));

// Lazy Load Admin Portal Pages
const AdminLogin = lazy(() => import('./pages/admin/AdminLogin'));
const Dashboard = lazy(() => import('./pages/admin/Dashboard'));
const AddQuestion = lazy(() => import('./pages/admin/AddQuestion'));
const AddQuestionFile = lazy(() => import('./pages/admin/AddQuestionFile'));
const EditQuestion = lazy(() => import('./pages/admin/EditQuestion'));
const ViewQuestions = lazy(() => import('./pages/admin/ViewQuestions'));
const UploadCSV = lazy(() => import('./pages/admin/UploadCSV'));
const StudentManagement = lazy(() => import('./pages/admin/StudentManagement'));
const StudentResults = lazy(() => import('./pages/admin/StudentResults'));
const ViewMistakes = lazy(() => import('./pages/admin/ViewMistakes'));
const WeeklyTestManagement = lazy(() => import('./pages/admin/WeeklyTestManagement'));
const QuestionUpload = lazy(() => import('./pages/admin/QuestionUpload'));
const MockTestManagement = lazy(() => import('./pages/admin/MockTestManagement'));

// Fallback 404 Page
const NotFound = lazy(() => import('./pages/NotFound'));

// Global elegant loading fallback spinner
const LoadingFallback = () => (
  <div className="d-flex flex-column justify-content-center align-items-center min-vh-50 py-5">
    <div className="spinner-border mb-3" role="status" style={{ width: '3rem', height: '3rem', color: '#2f3b96' }}>
      <span className="visually-hidden">Loading page...</span>
    </div>
    <span className="text-secondary small fw-semibold animate-pulse font-sans">Loading topic content...</span>
  </div>
);

const App = () => {
  return (
    <div className="d-flex flex-column min-vh-100">
      <Navbar />
      <main className="flex-grow-1">
        <Suspense fallback={<LoadingFallback />}>
          <Routes>
            {/* Public Guest Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/student/login" element={<StudentLogin />} />
            <Route path="/student/register" element={<StudentRegister />} />
            <Route path="/student/forgot-password" element={<StudentForgotPassword />} />
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/student/topic-questions" element={<TopicQuestionsView />} />

            {/* Protected Student Portal */}
            <Route element={<StudentProtectedRoute />}>
              <Route path="/student/categories" element={<CategorySelect />} />
              <Route path="/student/exam" element={<Exam />} />
              <Route path="/student/result" element={<Result />} />
              <Route path="/student/leaderboard" element={<Leaderboard />} />
              <Route path="/student/previous-tests" element={<PreviousTests />} />
              <Route path="/student/mock-test" element={<StudentMockExam />} />
              <Route path="/student/mock-result" element={<StudentMockResult />} />
            </Route>

            {/* Protected Admin Portal */}
            <Route element={<AdminProtectedRoute />}>
              <Route path="/admin/dashboard" element={<Dashboard />} />
              <Route path="/admin/questions" element={<ViewQuestions />} />
              <Route path="/admin/questions/add" element={<AddQuestion />} />
              <Route path="/admin/questions/add-file" element={<AddQuestionFile />} />
              <Route path="/admin/questions/edit/:id" element={<EditQuestion />} />
              <Route path="/admin/questions/upload" element={<UploadCSV />} />
              <Route path="/admin/students" element={<StudentManagement />} />
              <Route path="/admin/results" element={<StudentResults />} />
              <Route path="/admin/results/:id" element={<ViewMistakes />} />
              <Route path="/admin/weekly" element={<WeeklyTestManagement />} />
              <Route path="/admin/weekly/upload" element={<QuestionUpload />} />
              <Route path="/admin/mock-test" element={<MockTestManagement />} />
            </Route>

            {/* Wildcard Fallback 404 Page */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      
      {/* Footer */}
      <footer className="bg-dark text-muted py-4 mt-auto border-top border-secondary border-opacity-10">
        <div className="container text-center">
          <p className="mb-1 small">&copy; {new Date().getFullYear()} SLA SkillUp. All Rights Reserved.</p>
          <span className="fs-8 text-secondary">Aptitude assessment engine secured with in-memory JWT authentication.</span>
        </div>
      </footer>
    </div>
  );
};

export default App;
