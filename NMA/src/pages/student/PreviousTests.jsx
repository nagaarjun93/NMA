import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getWeeklyTestHistory } from '../../services/examService';

const PreviousTests = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const navigate = useNavigate();

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        setLoading(true);
        setError('');
        const data = await getWeeklyTestHistory();
        setHistory(data || []);
      } catch (err) {
        console.error(err);
        setError(err.response?.data?.message || 'Failed to retrieve previous weekly test attempts.');
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  const handleViewResult = (item) => {
    navigate('/student/result', {
      state: {
        score: item.score,
        total: item.total,
        correct_answers: item.correct_answers,
        wrong_answers: item.wrong_answers,
        percentage: item.percentage,
        pass_status: item.pass_status,
        time_taken: item.time_taken,
        category: item.weekly_test?.week_name || item.category || 'Weekly Test',
      },
    });
  };

  return (
    <div className="container py-5 my-md-2">
      {/* Page Header */}
      <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between mb-4 gap-3 animate-fade-in">
        <div>
          <h3 className="fw-bold text-dark mb-1">
            <i className="bi bi-clock-history me-2 text-primary"></i>Previous Weekly Tests
          </h3>
          <p className="text-secondary small mb-0">View all finished and archived weekly tests you have completed</p>
        </div>
        <button
          onClick={() => navigate('/student/category-select')}
          className="btn btn-outline-secondary rounded-pill px-3 btn-sm"
        >
          <i className="bi bi-arrow-left me-1"></i> Back to Assessment Portal
        </button>
      </div>

      {loading && (
        <div className="d-flex flex-column align-items-center py-5 animate-fade-in">
          <div className="spinner-border mb-3" role="status" style={{ width: '3rem', height: '3rem', color: '#2f3b96' }}>
            <span className="visually-hidden">Loading...</span>
          </div>
          <span className="text-secondary small">Loading past test history...</span>
        </div>
      )}

      {error && (
        <div className="alert alert-danger py-4 shadow-sm border-0 rounded-4 text-center animate-fade-in" role="alert">
          <i className="bi bi-exclamation-octagon fs-1 text-danger mb-3 d-block"></i>
          <h5 className="fw-bold text-dark mb-1">Error</h5>
          <p className="mb-0 text-muted small">{error}</p>
        </div>
      )}

      {!loading && !error && history.length === 0 && (
        <div className="card border-0 shadow-sm rounded-4 text-center py-5 p-4 animate-fade-in">
          <div className="mb-3">
            <i className="bi bi-journal-x fs-1 text-muted"></i>
          </div>
          <h5 className="fw-bold text-dark mb-2">No Previous Weekly Tests Found</h5>
          <p className="text-secondary small mb-4 max-w-md mx-auto" style={{ maxWidth: '420px' }}>
            You have not submitted attempts for any past or archived weekly tests yet. When current weekly tests finish and new weeks are published, your completed attempts will appear here.
          </p>
          <div>
            <button
              onClick={() => navigate('/student/category-select')}
              className="btn btn-primary rounded-pill px-4 py-2 font-semibold shadow-sm"
            >
              Take Current Active Test
            </button>
          </div>
        </div>
      )}

      {!loading && !error && history.length > 0 && (
        <div className="row g-4 animate-fade-in">
          {history.map((item, idx) => {
            const wt = item.weekly_test || {};
            const pct = item.percentage !== undefined ? item.percentage : 0;
            const isPass = item.pass_status === 'PASS';

            return (
              <div key={item.result_id || idx} className="col-12 col-lg-6">
                <div className="card border-0 shadow-sm rounded-4 h-100 p-3 p-md-4 transition-all hover-shadow">
                  <div className="d-flex flex-column flex-sm-row align-items-start justify-content-between mb-3 gap-2">
                    <div>
                      <span className="badge bg-primary-subtle text-primary border border-primary-subtle rounded-pill px-3 py-1 fw-bold mb-2">
                        {wt.week_name || 'Archived Week'}
                      </span>
                      <h5 className="fw-bold text-dark mb-1">{wt.topic || item.category || 'General Aptitude'}</h5>
                      <p className="text-muted small mb-0">{wt.title || wt.description || 'Weekly Aptitude Test'}</p>
                    </div>
                    <span className={`badge rounded-pill px-3 py-1.5 fw-bold fs-7 ${isPass ? 'bg-success text-white' : 'bg-danger text-white'}`}>
                      {item.pass_status || (pct >= 50 ? 'PASS' : 'FAIL')}
                    </span>
                  </div>

                  <div className="bg-light p-3 rounded-3 mb-4">
                    <div className="row text-center g-2">
                      <div className="col-4 border-end">
                        <span className="text-muted fs-8 text-uppercase d-block fw-semibold">Status</span>
                        <strong className="fs-6 text-success">Submitted</strong>
                      </div>
                      <div className="col-4 border-end">
                        <span className="text-muted fs-8 text-uppercase d-block fw-semibold">Questions</span>
                        <strong className="fs-6 text-dark font-monospace">
                          {item.total || 'N/A'}
                        </strong>
                      </div>
                      <div className="col-4">
                        <span className="text-muted fs-8 text-uppercase d-block fw-semibold">Time Taken</span>
                        <strong className="fs-6 text-dark font-monospace">
                          {item.time_taken ? `${Math.floor(item.time_taken / 60)}m ${item.time_taken % 60}s` : 'N/A'}
                        </strong>
                      </div>
                    </div>
                  </div>

                  <div className="d-flex align-items-center justify-content-between mt-auto pt-2 border-top">
                    <span className="text-muted small">
                      <i className="bi bi-calendar-check me-1"></i>
                      {item.completed_date ? new Date(item.completed_date).toLocaleDateString() : 'N/A'}
                    </span>
                    <button
                      onClick={() => handleViewResult(item)}
                      className="btn btn-outline-primary rounded-pill px-3 btn-sm fw-semibold"
                    >
                      <i className="bi bi-eye me-1"></i> View Result Breakdown
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default PreviousTests;
