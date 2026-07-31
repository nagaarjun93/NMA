import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getQuestions, getStudents, getResults } from '../../services/adminService';

const Dashboard = () => {
  const [totalQuestions, setTotalQuestions] = useState(0);
  const [categoriesCount, setCategoriesCount] = useState(0);
  const [totalStudents, setTotalStudents] = useState(0);
  const [totalAttempts, setTotalAttempts] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        // Fetch all metrics concurrently
        const [questions, students, results] = await Promise.all([
          getQuestions(),
          getStudents(),
          getResults()
        ]);

        if (questions && Array.isArray(questions)) {
          setTotalQuestions(questions.length);
          const uniqueCategories = new Set(questions.map((q) => q.category).filter(Boolean));
          setCategoriesCount(uniqueCategories.size);
        }

        if (students && Array.isArray(students)) {
          setTotalStudents(students.length);
        }

        if (results && Array.isArray(results)) {
          setTotalAttempts(results.length);
        }
      } catch (err) {
        console.error('Failed to load dashboard metrics stats:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  return (
    <div className="container py-5 my-md-2">
      <div className="d-flex flex-column flex-sm-row align-items-start align-items-sm-center justify-content-between mb-4 gap-3 animate-fade-in">
        <div>
          <h2 className="fw-bold text-dark mb-1">Admin Dashboard</h2>
          <p className="text-secondary small mb-0">Control panel to configure exam questions and view statistics</p>
        </div>
        <span className="badge bg-dark px-3 py-2 rounded-pill fw-bold text-uppercase">System Console</span>
      </div>

      <div className="row g-4 mb-5 animate-fade-in">
        {/* Total Questions Card */}
        <div className="col-12 col-md-6 col-lg-3">
          <div className="card border-0 shadow-sm rounded-4 p-3 bg-gradient text-white" style={{ backgroundColor: '#2f3b96' }}>
            <div className="card-body d-flex align-items-center">
              <div className="rounded-3 p-3 bg-white bg-opacity-20 me-3">
                <i className="bi bi-question-square-fill fs-3"></i>
              </div>
              <div>
                <h6 className="text-white text-opacity-75 mb-1 text-uppercase fw-bold fs-8">Total Questions</h6>
                <h2 className="fw-extrabold mb-0">{loading ? '...' : totalQuestions}</h2>
              </div>
            </div>
          </div>
        </div>

        {/* Categories Card */}
        <div className="col-md-6 col-lg-3">
          <div className="card border-0 shadow-sm rounded-4 p-3 text-white bg-gradient" style={{ backgroundColor: '#4895ef' }}>
            <div className="card-body d-flex align-items-center">
              <div className="rounded-3 p-3 bg-white bg-opacity-20 me-3">
                <i className="bi bi-tags-fill fs-3"></i>
              </div>
              <div>
                <h6 className="text-white text-opacity-75 mb-1 text-uppercase fw-bold fs-8">Active Subjects</h6>
                <h2 className="fw-extrabold mb-0">{loading ? '...' : categoriesCount}</h2>
              </div>
            </div>
          </div>
        </div>

        {/* Total Registered Students Card */}
        <div className="col-md-6 col-lg-3">
          <div className="card border-0 shadow-sm rounded-4 p-3 text-white bg-gradient" style={{ backgroundColor: '#7209b7' }}>
            <div className="card-body d-flex align-items-center">
              <div className="rounded-3 p-3 bg-white bg-opacity-20 me-3">
                <i className="bi bi-people-fill fs-3"></i>
              </div>
              <div>
                <h6 className="text-white text-opacity-75 mb-1 text-uppercase fw-bold fs-8">Registered Candidates</h6>
                <h2 className="fw-extrabold mb-0">{loading ? '...' : totalStudents}</h2>
              </div>
            </div>
          </div>
        </div>

        {/* Total Attempts Card */}
        <div className="col-md-6 col-lg-3">
          <Link to="/admin/results" className="text-decoration-none">
            <div className="card border-0 shadow-sm rounded-4 p-3 text-white bg-gradient hover-shadow transition-card" style={{ backgroundColor: '#2a9d8f', cursor: 'pointer' }}>
              <div className="card-body d-flex align-items-center">
                <div className="rounded-3 p-3 bg-white bg-opacity-20 me-3">
                  <i className="bi bi-check-circle-fill fs-3"></i>
                </div>
                <div>
                  <h6 className="text-white text-opacity-75 mb-1 text-uppercase fw-bold fs-8">Total Assessments</h6>
                  <h2 className="fw-extrabold mb-0">{loading ? '...' : totalAttempts}</h2>
                </div>
              </div>
            </div>
          </Link>
        </div>
      </div>

      <h5 className="fw-bold text-dark mb-4 animate-fade-in">Management Actions</h5>
      
      <div className="row g-4 animate-fade-in">
        {/* Questions registry */}
        <div className="col-md-6 col-lg-3">
          <div className="card border-0 shadow-sm h-100 rounded-4 p-3 text-center transition-card">
            <div className="card-body d-flex flex-column align-items-center">
              <div className="bg-primary bg-opacity-10 text-primary p-3 rounded-circle mb-3" style={{ color: '#2f3b96' }}>
                <i className="bi bi-search fs-2" style={{ color: '#2f3b96' }}></i>
              </div>
              <h5 className="fw-bold text-dark mb-2">View & Search</h5>
              <p className="text-secondary small mb-4 flex-grow-1">Browse, query, filter, edit, or delete existing aptitude questions.</p>
              <Link to="/admin/questions" className="btn btn-outline-primary rounded-pill px-4 fw-semibold w-100 mt-auto">
                Go to Registry
              </Link>
            </div>
          </div>
        </div>

        {/* Student Management */}
        <div className="col-md-6 col-lg-3">
          <div className="card border-0 shadow-sm h-100 rounded-4 p-3 text-center transition-card">
            <div className="card-body d-flex flex-column align-items-center">
              <div className="bg-info bg-opacity-10 text-info p-3 rounded-circle mb-3" style={{ color: '#4895ef' }}>
                <i className="bi bi-person-gear fs-2 text-info"></i>
              </div>
              <h5 className="fw-bold text-dark mb-2">Manage Candidates</h5>
              <p className="text-secondary small mb-4 flex-grow-1">Monitor candidate details, status updates, trainers, and score logs.</p>
              <Link to="/admin/students" className="btn btn-outline-info text-info-emphasis rounded-pill px-4 fw-semibold w-100 mt-auto">
                Manage Students
              </Link>
            </div>
          </div>
        </div>

        {/* Add Question */}
        <div className="col-md-6 col-lg-3">
          <div className="card border-0 shadow-sm h-100 rounded-4 p-3 text-center transition-card">
            <div className="card-body d-flex flex-column align-items-center">
              <div className="bg-success bg-opacity-10 text-success p-3 rounded-circle mb-3">
                <i className="bi bi-plus-lg fs-2"></i>
              </div>
              <h5 className="fw-bold text-dark mb-2">Add Question</h5>
              <p className="text-secondary small mb-4 flex-grow-1">Manually write questions, choices, and specify the correct option key.</p>
              <Link to="/admin/questions/add" className="btn btn-outline-success rounded-pill px-4 fw-semibold w-100 mt-auto">
                Create Question
              </Link>
            </div>
          </div>
        </div>

        {/* Bulk upload CSV */}
        <div className="col-md-6 col-lg-3">
          <div className="card border-0 shadow-sm h-100 rounded-4 p-3 text-center transition-card">
            <div className="card-body d-flex flex-column align-items-center">
              <div className="bg-warning bg-opacity-10 text-warning p-3 rounded-circle mb-3">
                <i className="bi bi-file-earmark-spreadsheet-fill fs-2 text-warning"></i>
              </div>
              <h5 className="fw-bold text-dark mb-2">Bulk CSV Upload</h5>
              <p className="text-secondary small mb-4 flex-grow-1">Upload bulk questions using spreadsheet CSV templates for database inserts.</p>
              <Link to="/admin/questions/upload" className="btn btn-outline-warning text-dark rounded-pill px-4 fw-semibold w-100 mt-auto">
                Import CSV File
              </Link>
            </div>
          </div>
        </div>

        {/* Weekly Test Management */}
        <div className="col-md-6 col-lg-3">
          <div className="card border-0 shadow-sm h-100 rounded-4 p-3 text-center transition-card">
            <div className="card-body d-flex flex-column align-items-center">
              <div className="bg-primary bg-opacity-10 text-primary p-3 rounded-circle mb-3">
                <i className="bi bi-calendar-check fs-2 text-primary"></i>
              </div>
              <h5 className="fw-bold text-dark mb-2">Weekly Tests</h5>
              <p className="text-secondary small mb-4 flex-grow-1">Create and schedule weekly assessments, durations, and time windows.</p>
              <Link to="/admin/weekly" className="btn btn-outline-primary rounded-pill px-4 fw-semibold w-100 mt-auto">
                Manage Weekly Tests
              </Link>
            </div>
          </div>
        </div>

        {/* Question Upload */}
        <div className="col-md-6 col-lg-3">
          <div className="card border-0 shadow-sm h-100 rounded-4 p-3 text-center transition-card">
            <div className="card-body d-flex flex-column align-items-center">
              <div className="bg-success bg-opacity-10 text-success p-3 rounded-circle mb-3">
                <i className="bi bi-cloud-upload fs-2 text-success"></i>
              </div>
              <h5 className="fw-bold text-dark mb-2">Question Upload</h5>
              <p className="text-secondary small mb-4 flex-grow-1">Upload CSV or add questions manually and link them to weekly tests.</p>
              <Link to="/admin/weekly/upload" className="btn btn-outline-success rounded-pill px-4 fw-semibold w-100 mt-auto">
                Upload Questions
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
