import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { requestResetOtp, verifyAndResetPassword } from '../../services/authService';

const StudentForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [step, setStep] = useState(1); // 1: Email, 2: OTP & Reset, 3: Success
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [debugOtp, setDebugOtp] = useState('');

  const navigate = useNavigate();

  const handleRequestOtp = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    setLoading(true);
    setError('');
    setDebugOtp('');

    try {
      const data = await requestResetOtp(email);
      setSuccessMsg(data.message || 'OTP sent successfully!');
      if (data.debugOtp) {
        setDebugOtp(data.debugOtp);
      }
      setStep(2);
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message || 
        err.response?.data || 
        'Could not find an account with that email address.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!otp.trim()) {
      setError('Verification passcode is required.');
      return;
    }
    if (otp.trim().length !== 6) {
      setError('Passcode must be a 6-digit numeric code.');
      return;
    }
    if (!password) {
      setError('Please enter a new password.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await verifyAndResetPassword(email, otp, password);
      setStep(3);
      setTimeout(() => {
        navigate('/student/login');
      }, 3000);
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message || 
        err.response?.data || 
        'Verification failed. The OTP may be incorrect or expired.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5 my-md-4 animate-fade-in">
      <div className="row justify-content-center">
        <div className="col-md-6 col-lg-5">
          <div className="card border-0 shadow-lg rounded-4 p-4 p-md-5 bg-white position-relative">
            <div className="position-absolute top-0 start-0 w-100" style={{ height: '6px', backgroundColor: '#2f3b96' }}></div>
            
            <div className="text-center mb-4">
              <div className="d-inline-flex bg-primary bg-opacity-10 text-primary p-3 rounded-circle mb-3" style={{ color: '#2f3b96' }}>
                <i className="bi bi-shield-lock-fill fs-2" style={{ color: '#2f3b96' }}></i>
              </div>
              <h3 className="fw-extrabold text-dark mb-1">Reset Password</h3>
              <p className="text-secondary small">Recover access to your student assessment dashboard</p>
            </div>

            {error && (
              <div className="alert alert-danger d-flex align-items-center small py-3 rounded-3 shadow-sm" role="alert">
                <i className="bi bi-exclamation-triangle-fill me-2 fs-5"></i>
                <div className="fw-semibold">{error}</div>
              </div>
            )}

            {/* Step 1: Request OTP */}
            {step === 1 && (
              <form onSubmit={handleRequestOtp}>
                <div className="mb-4">
                  <label htmlFor="resetEmail" className="form-label small fw-bold text-secondary mb-1">Registered Email ID</label>
                  <div className="input-group">
                    <span className="input-group-text bg-light border-end-0"><i className="bi bi-envelope text-secondary"></i></span>
                    <input
                      type="email"
                      className="form-control bg-light border-start-0"
                      id="resetEmail"
                      placeholder="student@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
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
                      Locating student profile...
                    </>
                  ) : (
                    'Request Passcode (OTP)'
                  )}
                </button>
              </form>
            )}

            {/* Step 2: Input OTP & New Password */}
            {step === 2 && (
              <>
                {successMsg && (
                  <div className="alert alert-success d-flex align-items-center small py-2.5 rounded-3 mb-3" role="alert">
                    <i className="bi bi-info-circle-fill me-2 fs-6"></i>
                    <div>{successMsg}</div>
                  </div>
                )}

                {debugOtp && (
                  <div className="alert alert-warning py-3 rounded-3 mb-4 text-center border-warning border-opacity-50" style={{ backgroundColor: 'rgba(255, 193, 7, 0.08)' }}>
                    <i className="bi bi-bug-fill text-warning fs-4 mb-1 d-block"></i>
                    <h6 className="fw-bold mb-1 text-dark">Local Testing Helper</h6>
                    <p className="small mb-2 text-secondary">A mock OTP has been returned for test convenience:</p>
                    <span className="badge bg-warning text-dark fs-5 font-monospace px-4 py-2 border rounded-pill fw-extrabold">{debugOtp}</span>
                  </div>
                )}

                <form onSubmit={handleResetPassword}>
                  <div className="mb-3">
                    <label htmlFor="otpCode" className="form-label small fw-bold text-secondary mb-1">Enter 6-Digit Passcode</label>
                    <div className="input-group">
                      <span className="input-group-text bg-light border-end-0"><i className="bi bi-key text-secondary"></i></span>
                      <input
                        type="text"
                        maxLength="6"
                        className="form-control bg-light border-start-0 text-center fw-extrabold font-monospace fs-5"
                        style={{ letterSpacing: '4px' }}
                        id="otpCode"
                        placeholder="000000"
                        value={otp}
                        onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                        required
                        disabled={loading}
                      />
                    </div>
                  </div>

                  <div className="mb-3">
                    <label htmlFor="newPassword" className="form-label small fw-bold text-secondary mb-1">Create New Password</label>
                    <div className="input-group">
                      <span className="input-group-text bg-light border-end-0"><i className="bi bi-lock text-secondary"></i></span>
                      <input
                        type="password"
                        className="form-control bg-light border-start-0"
                        id="newPassword"
                        placeholder="Choose strong password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        disabled={loading}
                      />
                    </div>
                  </div>

                  <div className="mb-4">
                    <label htmlFor="confirmPassword" className="form-label small fw-bold text-secondary mb-1">Confirm New Password</label>
                    <div className="input-group">
                      <span className="input-group-text bg-light border-end-0"><i className="bi bi-check2-circle text-secondary"></i></span>
                      <input
                        type="password"
                        className="form-control bg-light border-start-0"
                        id="confirmPassword"
                        placeholder="Retype password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                        disabled={loading}
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="btn btn-success w-100 py-3 rounded-pill fw-bold shadow-sm mb-2"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                        Updating credentials...
                      </>
                    ) : (
                      'Update Password'
                    )}
                  </button>
                  
                  <button 
                    type="button" 
                    className="btn btn-outline-secondary w-100 py-3.5 rounded-pill fw-semibold mb-2 mt-1 small"
                    onClick={() => setStep(1)}
                    disabled={loading}
                  >
                    Back to Request OTP
                  </button>
                </form>
              </>
            )}

            {/* Step 3: Success */}
            {step === 3 && (
              <div className="text-center py-3 animate-pulse">
                <i className="bi bi-check-circle-fill text-success fs-1 mb-3 d-block"></i>
                <h5 className="fw-extrabold text-dark">Password Updated!</h5>
                <p className="text-secondary small mb-4">Your new password is now active in the database. Redirecting to Student Login...</p>
                <div className="spinner-border text-success" role="status" style={{ width: '2rem', height: '2rem' }}>
                  <span className="visually-hidden">Loading...</span>
                </div>
              </div>
            )}

            <div className="text-center mt-3">
              <Link to="/student/login" className="text-decoration-none small fw-bold" style={{ color: '#2f3b96' }}>
                <i className="bi bi-arrow-left me-1"></i> Back to Student Login
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentForgotPassword;
