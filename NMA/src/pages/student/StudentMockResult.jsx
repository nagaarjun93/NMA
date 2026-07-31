import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { getMockResult } from '../../services/examService';

const StudentMockResult = () => {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    // If state contains result from immediate submission, use it
    if (location.state?.result) {
      setResult(location.state.result);
      setLoading(false);
    } else {
      fetchResult();
    }
  }, [location.state]);

  const fetchResult = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getMockResult();
      setResult(data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch your Mock Test result.');
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (seconds) => {
    if (!seconds) return '0s';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-light py-5">
        <div className="spinner-border text-primary" role="status" style={{ width: '3rem', height: '3rem' }}></div>
        <p className="text-secondary fw-semibold mt-3">Loading Mock Test Result...</p>
      </div>
    );
  }

  if (error || !result) {
    return (
      <div className="container py-5 my-5">
        <div className="card border-0 shadow-md rounded-4 p-5 text-center bg-white max-w-lg mx-auto">
          <i className="bi bi-exclamation-circle text-warning fs-1 mb-3"></i>
          <h4 className="fw-bold text-dark">No Result Found</h4>
          <p className="text-secondary small mb-4">{error || 'You have not attempted the Mock Test yet.'}</p>
          <button onClick={() => navigate('/student/categories')} className="btn btn-primary rounded-pill px-4 fw-bold">
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const isPassed = (result.pass_status || result.passStatus || '').toUpperCase() === 'PASS';

  return (
    <div className="container py-5 my-md-3">
      <div className="max-w-2xl mx-auto animate-fade-in">
        <div className="card border-0 shadow-lg rounded-4 overflow-hidden bg-white">
          {/* HEADER BADGE */}
          <div className={`p-4 p-md-5 text-center text-white ${isPassed ? 'bg-success' : 'bg-danger'}`}>
            <div className="w-20 h-20 rounded-circle bg-white/20 d-inline-flex align-items-center justify-center mb-3">
              <i className={`bi ${isPassed ? 'bi-trophy-fill' : 'bi-x-circle-fill'} fs-1`}></i>
            </div>
            <span className="badge bg-white text-dark rounded-pill px-3 py-1 fw-bold uppercase tracking-wider mb-2">
              Mock Test Submission
            </span>
            <h2 className="fw-extrabold display-5 mb-1">{isPassed ? 'PASSED' : 'FAILED'}</h2>
            <p className="mb-0 text-white-50 small">
              {isPassed 
                ? 'Your Mock Test submission has been recorded with a passing status.' 
                : 'Your Mock Test submission has been recorded.'}
            </p>
          </div>

          {/* CONFIRMATION & NON-NUMERIC STATS GRID */}
          <div className="p-3 p-md-5">
            <div className="row g-3 mb-4">
              <div className="col-6">
                <div className="bg-light p-3 rounded-4 text-center border">
                  <span className="text-secondary small font-bold uppercase d-block mb-1">Status</span>
                  <span className={`fs-4 fw-extrabold ${isPassed ? 'text-success' : 'text-danger'}`}>
                    {result.pass_status || result.passStatus || (isPassed ? 'PASS' : 'FAIL')}
                  </span>
                </div>
              </div>
              <div className="col-6">
                <div className="bg-light p-3 rounded-4 text-center border">
                  <span className="text-secondary small font-bold uppercase d-block mb-1">Time Taken</span>
                  <span className="fs-5 fw-bold text-dark">{formatTime(result.time_taken || result.timeTaken)}</span>
                </div>
              </div>
            </div>

            {/* DETAILED SUMMARY LIST */}
            <div className="list-group list-group-flush border rounded-4 mb-4">
              <div className="list-group-item d-flex justify-content-between align-items-center py-3">
                <span className="text-secondary fw-semibold">Assessment Type</span>
                <span className="fw-bold text-dark fs-6">General Aptitude Mock Test</span>
              </div>
              <div className="list-group-item d-flex justify-content-between align-items-center py-3">
                <span className="text-secondary fw-semibold">Total Questions</span>
                <span className="fw-bold text-dark fs-6">{result.total}</span>
              </div>
              <div className="list-group-item d-flex justify-content-between align-items-center py-3">
                <span className="text-secondary fw-semibold">Submission Record</span>
                <span className="badge bg-success-subtle text-success border rounded-pill px-3 py-1.5 fw-bold fs-6">
                  Saved in Database
                </span>
              </div>
              <div className="list-group-item d-flex justify-content-between align-items-center py-3">
                <span className="text-secondary fw-semibold">Submission Date</span>
                <span className="text-dark small fw-medium">
                  {result.submitted_at ? new Date(result.submitted_at).toLocaleString() : 'N/A'}
                </span>
              </div>
            </div>

            {/* ACTIONS */}
            <div className="d-flex justify-content-center">
              <button
                onClick={() => navigate('/student/categories')}
                className="btn btn-primary px-5 py-3 rounded-pill fw-bold shadow-md"
                style={{ backgroundColor: '#2f3b96', borderColor: '#2f3b96' }}
              >
                Back to Assessment Portal
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentMockResult;
