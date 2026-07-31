import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { login } from '../../services/authService';

const StudentLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const { loginStudent } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const data = await login(email, password);
      // Backend response expected: { token, student: { id, name, email } }
      if (data && data.token && data.student) {
        loginStudent(data.student, data.token);
        navigate('/student/categories');
      } else {
        setError('Invalid server response format. Missing required fields.');
      }
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message || 
        err.response?.data || 
        'Failed to log in. Please verify your credentials and try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5 my-md-4">
      <div className="row justify-content-center">
        <div className="col-md-6 col-lg-5">
          <div className="card border-0 shadow-lg rounded-4 p-4 p-md-5">
            <div className="text-center mb-4">
              <div className="d-inline-flex bg-primary bg-opacity-10 text-primary p-3 rounded-circle mb-3" style={{ color: '#2f3b96' }}>
                <i className="bi bi-person-bounding-box fs-2" style={{ color: '#2f3b96' }}></i>
              </div>
              <h3 className="fw-bold text-dark mb-1">Student Portal</h3>
              <p className="text-secondary small">Access your timed assessments and rankings</p>
            </div>

            {error && (
              <div className="alert alert-danger d-flex align-items-center small py-3" role="alert">
                <i className="bi bi-exclamation-triangle-fill me-2 fs-5"></i>
                <div>{error}</div>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label htmlFor="studentEmail" className="form-label small fw-semibold text-secondary">Email Address</label>
                <div className="input-group">
                  <span className="input-group-text bg-light border-end-0"><i className="bi bi-envelope text-secondary"></i></span>
                  <input
                    type="email"
                    className="form-control bg-light border-start-0"
                    id="studentEmail"
                    placeholder="student@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    disabled={loading}
                  />
                </div>
              </div>

              <div className="mb-3">
                <div className="d-flex justify-content-between align-items-center mb-1">
                  <label htmlFor="studentPassword" className="form-label small fw-semibold text-secondary mb-0">Password</label>
                  <Link to="/student/forgot-password" className="text-decoration-none small fw-bold" style={{ color: '#2f3b96' }}>
                    Forgot Password?
                  </Link>
                </div>
                <div className="input-group">
                  <span className="input-group-text bg-light border-end-0"><i className="bi bi-lock text-secondary"></i></span>
                  <input
                    type="password"
                    className="form-control bg-light border-start-0"
                    id="studentPassword"
                    placeholder="Enter password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    disabled={loading}
                  />
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary w-100 py-3 rounded-pill fw-bold shadow-sm mb-2"
                style={{ backgroundColor: '#2f3b96', borderColor: '#2f3b96' }}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                    Verifying Identity...
                  </>
                ) : (
                  'Sign In'
                )}
              </button>
            </form>

            <div className="text-center mt-3">
              <span className="text-muted small">New to QuestionPro? </span>
              <Link to="/student/register" className="text-decoration-none small fw-bold" style={{ color: '#2f3b96' }}>
                Create an account
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentLogin;
