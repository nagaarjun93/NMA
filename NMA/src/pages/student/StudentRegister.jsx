import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { register } from '../../services/authService';

const StudentRegister = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [courseName, setCourseName] = useState('');
  const [trainerName, setTrainerName] = useState('');

  const [loading, setLoading] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const navigate = useNavigate();

  const validateForm = () => {
    const errors = {};
    if (!name.trim()) {
      errors.name = 'Full name is required.';
    } else if (name.trim().length < 3) {
      errors.name = 'Name must be at least 3 characters.';
    }

    if (!email.trim()) {
      errors.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = 'Please enter a valid email address.';
    }

    if (!phone.trim()) {
      errors.phone = 'Phone number is required.';
    } else if (!/^\d{10}$/.test(phone)) {
      errors.phone = 'Phone number must be exactly 10 digits.';
    }

    if (!courseName.trim()) {
      errors.courseName = 'Course name is required.';
    }

    if (!trainerName.trim()) {
      errors.trainerName = 'Trainer name is required.';
    }

    if (!password) {
      errors.password = 'Password is required.';
    } else if (password.length < 6) {
      errors.password = 'Password must be at least 6 characters.';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      await register(name, email, password, phone, courseName, trainerName);
      setSuccess(true);
      setTimeout(() => {
        navigate('/student/login');
      }, 2000);
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message ||
        err.response?.data ||
        'Failed to register student. Please check details and try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5 my-md-2 animate-fade-in">
      <div className="row justify-content-center">
        <div className="col-md-8 col-lg-6 col-xl-5">
          <div className="card border-0 shadow-lg rounded-4 p-4 p-md-5 bg-white position-relative">
            <div className="position-absolute top-0 start-0 w-100" style={{ height: '6px', backgroundColor: '#2f3b96' }}></div>

            <div className="text-center mb-4">
              <div className="d-inline-flex bg-primary bg-opacity-10 text-primary p-3 rounded-circle mb-3" style={{ color: '#2f3b96' }}>
                <i className="bi bi-person-plus-fill fs-2" style={{ color: '#2f3b96' }}></i>
              </div>
              <h3 className="fw-extrabold text-dark mb-1">Create Account</h3>
              <p className="text-secondary small">Register to start mock placement assessments</p>
            </div>

            {success ? (
              <div className="alert alert-success d-flex align-items-center small py-3 rounded-3 shadow-sm" role="alert">
                <i className="bi bi-check-circle-fill me-2 fs-5 text-success"></i>
                <div className="fw-semibold">Registration successful! Redirecting to login...</div>
              </div>
            ) : (
              <>
                {error && (
                  <div className="alert alert-danger d-flex align-items-center small py-3 rounded-3 shadow-sm" role="alert">
                    <i className="bi bi-exclamation-triangle-fill me-2 fs-5 text-danger"></i>
                    <div className="fw-semibold">{error}</div>
                  </div>
                )}

                <form onSubmit={handleSubmit} noValidate>
                  {/* Name Input */}
                  <div className="mb-3">
                    <label htmlFor="regName" className="form-label small fw-bold text-secondary mb-1">Full Name</label>
                    <div className="input-group">
                      <span className="input-group-text bg-light border-end-0"><i className="bi bi-person text-secondary"></i></span>
                      <input
                        type="text"
                        className={`form-control bg-light border-start-0 ${validationErrors.name ? 'is-invalid' : ''}`}
                        id="regName"
                        placeholder="John Doe"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                        disabled={loading}
                      />
                      {validationErrors.name && <div className="invalid-feedback">{validationErrors.name}</div>}
                    </div>
                  </div>

                  {/* Course Name Input */}
                  <div className="mb-3">
                    <label htmlFor="regCourse" className="form-label small fw-bold text-secondary mb-1">Course Name</label>
                    <div className="input-group">
                      <span className="input-group-text bg-light border-end-0"><i className="bi bi-journal-text text-secondary"></i></span>
                      <input
                        type="text"
                        className={`form-control bg-light border-start-0 ${validationErrors.courseName ? 'is-invalid' : ''}`}
                        id="regCourse"
                        placeholder="e.g. B.Tech Computer Science"
                        value={courseName}
                        onChange={(e) => setCourseName(e.target.value)}
                        required
                        disabled={loading}
                      />
                      {validationErrors.courseName && <div className="invalid-feedback">{validationErrors.courseName}</div>}
                    </div>
                  </div>

                  {/* Trainer Name Input */}
                  <div className="mb-3">
                    <label htmlFor="regTrainer" className="form-label small fw-bold text-secondary mb-1">Trainer Name</label>
                    <div className="input-group">
                      <span className="input-group-text bg-light border-end-0"><i className="bi bi-person-badge text-secondary"></i></span>
                      <input
                        type="text"
                        className={`form-control bg-light border-start-0 ${validationErrors.trainerName ? 'is-invalid' : ''}`}
                        id="regTrainer"
                        placeholder="e.g. Dr. Rajesh Kumar"
                        value={trainerName}
                        onChange={(e) => setTrainerName(e.target.value)}
                        required
                        disabled={loading}
                      />
                      {validationErrors.trainerName && <div className="invalid-feedback">{validationErrors.trainerName}</div>}
                    </div>
                  </div>

                  {/* Phone Input */}
                  <div className="mb-3">
                    <label htmlFor="regPhone" className="form-label small fw-bold text-secondary mb-1">Phone Number</label>
                    <div className="input-group">
                      <span className="input-group-text bg-light border-end-0"><i className="bi bi-telephone text-secondary"></i></span>
                      <input
                        type="tel"
                        className={`form-control bg-light border-start-0 ${validationErrors.phone ? 'is-invalid' : ''}`}
                        id="regPhone"
                        placeholder="10-digit mobile number"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        required
                        disabled={loading}
                      />
                      {validationErrors.phone && <div className="invalid-feedback">{validationErrors.phone}</div>}
                    </div>
                  </div>

                  {/* Email Input */}
                  <div className="mb-3">
                    <label htmlFor="regEmail" className="form-label small fw-bold text-secondary mb-1">Email Address</label>
                    <div className="input-group">
                      <span className="input-group-text bg-light border-end-0"><i className="bi bi-envelope text-secondary"></i></span>
                      <input
                        type="email"
                        className={`form-control bg-light border-start-0 ${validationErrors.email ? 'is-invalid' : ''}`}
                        id="regEmail"
                        placeholder="john@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        disabled={loading}
                      />
                      {validationErrors.email && <div className="invalid-feedback">{validationErrors.email}</div>}
                    </div>
                  </div>

                  {/* Password Input */}
                  <div className="mb-4">
                    <label htmlFor="regPassword" className="form-label small fw-bold text-secondary mb-1">Password</label>
                    <div className="input-group">
                      <span className="input-group-text bg-light border-end-0"><i className="bi bi-lock text-secondary"></i></span>
                      <input
                        type="password"
                        className={`form-control bg-light border-start-0 ${validationErrors.password ? 'is-invalid' : ''}`}
                        id="regPassword"
                        placeholder="Choose strong password (min 6 chars)"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        disabled={loading}
                      />
                      {validationErrors.password && <div className="invalid-feedback">{validationErrors.password}</div>}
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
                        Registering candidate...
                      </>
                    ) : (
                      'Register Candidate'
                    )}
                  </button>
                </form>
              </>
            )}

            <div className="text-center mt-3">
              <span className="text-muted small">Already have an account? </span>
              <Link to="/student/login" className="text-decoration-none small fw-bold" style={{ color: '#2f3b96' }}>
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentRegister;
