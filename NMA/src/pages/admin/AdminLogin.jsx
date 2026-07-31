import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { loginAdmin } from '../../services/adminService';

const AdminLogin = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { loginAdmin: performLogin } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username || !password) {
      setError('Please fill in both fields.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const data = await loginAdmin(username, password);
      // Expected response schema: { token }
      if (data && data.token) {
        performLogin(data.token);
        navigate('/admin/dashboard');
      } else {
        setError('Authentication was success, but token token was not returned.');
      }
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message || 
        err.response?.data || 
        'Login failed. Please verify administrator credentials.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5 my-md-4">
      <div className="row justify-content-center">
        <div className="col-md-6 col-lg-5 animate-fade-in">
          <div className="card border-0 shadow-lg rounded-4 p-4 p-md-5 bg-dark text-white">
            <div className="text-center mb-4">
              <div className="d-inline-flex bg-warning bg-opacity-10 text-warning p-3 rounded-circle mb-3">
                <i className="bi bi-shield-lock-fill fs-2"></i>
              </div>
              <h3 className="fw-bold mb-1 text-white">Admin Console</h3>
              <p className="text-muted small">Authorization required to access exam records</p>
            </div>

            {error && (
              <div className="alert alert-danger border-0 d-flex align-items-center small py-3" role="alert">
                <i className="bi bi-exclamation-triangle-fill me-2 fs-5"></i>
                <div>{error}</div>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label htmlFor="adminUser" className="form-label small fw-semibold text-secondary">Username</label>
                <div className="input-group">
                  <span className="input-group-text bg-secondary border-0 text-light"><i className="bi bi-person-fill"></i></span>
                  <input
                    type="text"
                    className="form-control bg-secondary text-white border-0"
                    id="adminUser"
                    placeholder="admin_username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    disabled={loading}
                  />
                </div>
              </div>

              <div className="mb-4">
                <label htmlFor="adminPassword" className="form-label small fw-semibold text-secondary">Password</label>
                <div className="input-group">
                  <span className="input-group-text bg-secondary border-0 text-light"><i className="bi bi-key-fill"></i></span>
                  <input
                    type="password"
                    className="form-control bg-secondary text-white border-0"
                    id="adminPassword"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    disabled={loading}
                  />
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-warning w-100 py-3 rounded-pill fw-bold text-dark shadow-sm"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2 text-dark" role="status" aria-hidden="true"></span>
                    Authenticating Console...
                  </>
                ) : (
                  'Login to Control Panel'
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
