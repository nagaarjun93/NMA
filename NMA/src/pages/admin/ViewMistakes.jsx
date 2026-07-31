import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getResultDetails } from '../../services/adminService';

const ViewMistakes = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [details, setDetails] = useState(null);

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        setLoading(true);
        setError('');
        const data = await getResultDetails(id);
        setDetails(data);
      } catch (err) {
        console.error(err);
        setError(err.response?.data?.message || 'Failed to retrieve detailed mistake analysis.');
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [id]);

  const getPercentage = (score, total) => {
    if (!total) return 0;
    return Math.round((score / total) * 100);
  };

  const getScoreColorClass = (pct) => {
    if (pct >= 80) return 'bg-success bg-opacity-10 text-success border border-success-subtle';
    if (pct >= 50) return 'bg-warning bg-opacity-10 text-warning border border-warning-subtle';
    return 'bg-danger bg-opacity-10 text-danger border border-danger-subtle';
  };

  const formatDuration = (seconds) => {
    if (!seconds) return '0s';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    if (mins > 0) return `${mins}m ${secs}s`;
    return `${secs}s`;
  };

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border mb-3" role="status" style={{ width: '3rem', height: '3rem', color: '#2f3b96' }}>
          <span className="visually-hidden">Loading details...</span>
        </div>
        <h5 className="text-secondary small">Compiling grading diagnostics...</h5>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger py-4 shadow-sm text-center rounded-4">
          <i className="bi bi-exclamation-octagon fs-1 text-danger mb-3 d-block"></i>
          <h5 className="fw-bold text-dark">Error Loading Report</h5>
          <p className="text-secondary small mb-3">{error}</p>
          <button className="btn btn-outline-danger btn-sm rounded-pill px-4" onClick={() => navigate('/admin/results')}>
            Back to Results
          </button>
        </div>
      </div>
    );
  }

  if (!details) return null;

  const pct = getPercentage(details.score, details.total);
  const correctCount = details.score;
  const incorrectCount = details.total - details.score;

  return (
    <div className="container py-5 my-md-2 animate-fade-in">
      {/* Header */}
      <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between mb-4 gap-3">
        <div>
          <h3 className="fw-bold text-dark mb-1">
            <i className="bi bi-patch-check-fill me-2 text-primary"></i>Assessment Report
          </h3>
          <p className="text-secondary small mb-0">Detailed student attempt breakdown and incorrect answers analysis</p>
        </div>
        <button onClick={() => navigate('/admin/results')} className="btn btn-outline-secondary rounded-pill px-3 btn-sm">
          <i className="bi bi-arrow-left-short me-1"></i> Back to Results Log
        </button>
      </div>

      {/* Overview Dossier Card */}
      <div className="card border-0 shadow-sm rounded-4 p-4 bg-white mb-4">
        <div className="row g-4 align-items-center">
          <div className="col-lg-8 border-end-lg">
            <div className="d-flex align-items-center mb-3">
              <div className="rounded-circle text-white d-flex align-items-center justify-content-center fw-bold me-3 shadow" style={{ width: '60px', height: '60px', backgroundColor: '#2f3b96', fontSize: '22px' }}>
                {(details.student?.name || 'S').charAt(0).toUpperCase()}
              </div>
              <div>
                <h4 className="fw-bold text-dark mb-0">{details.student?.name || 'Anonymous Student'}</h4>
                <span className="text-muted small"><i className="bi bi-envelope me-1"></i>{details.student?.email}</span>
                {details.student?.phone && (
                  <span className="text-muted small ms-3"><i className="bi bi-telephone me-1"></i>{details.student.phone}</span>
                )}
              </div>
            </div>
            
            <div className="row g-3 text-start">
              <div className="col-sm-6 col-md-4">
                <span className="text-muted small d-block mb-0.5">Quiz Category</span>
                <span className="badge bg-light text-secondary border px-3 py-1.5 rounded-pill fw-bold">{details.category}</span>
              </div>
              <div className="col-sm-6 col-md-4">
                <span className="text-muted small d-block mb-0.5">Submission Date</span>
                <span className="fw-bold text-dark small">{details.submittedAt ? new Date(details.submittedAt).toLocaleString() : 'N/A'}</span>
              </div>
              <div className="col-sm-6 col-md-4">
                <span className="text-muted small d-block mb-0.5">Time Expended</span>
                <span className="fw-bold text-dark small"><i className="bi bi-hourglass-split me-1 text-primary"></i>{formatDuration(details.time_taken)}</span>
              </div>
            </div>
          </div>

          <div className="col-lg-4 text-center">
            <span className="text-muted small d-block mb-2">Diagnostic Score</span>
            <div className="d-inline-flex flex-column align-items-center">
              <span className={`badge px-4 py-2 rounded-pill fw-extrabold fs-4 mb-2 ${getScoreColorClass(pct)}`}>
                {details.score} / {details.total}
              </span>
              <span className="fw-bold text-dark fs-5">{pct}% Accuracy</span>
            </div>
            <div className="d-flex justify-content-center gap-3 mt-3">
              <span className="badge bg-success bg-opacity-10 text-success border border-success-subtle px-3 py-1 rounded-pill small">
                Correct: {correctCount}
              </span>
              <span className="badge bg-danger bg-opacity-10 text-danger border border-danger-subtle px-3 py-1 rounded-pill small">
                Incorrect: {incorrectCount}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Question Analysis Title */}
      <h5 className="fw-bold text-dark mb-3"><i className="bi bi-list-check me-2"></i>Question-by-Question Grading</h5>

      {/* Questions Stack */}
      <div className="d-flex flex-column gap-4">
        {details.questions?.map((q, idx) => {
          const isCorrect = q.isCorrect;
          const isNotAnswered = q.studentAnswer === 'NOT_ANSWERED';
          
          return (
            <div key={q.questionId} className="card border-0 shadow-sm rounded-4 bg-white overflow-hidden">
              <div className="card-header border-0 bg-opacity-10 py-3 px-4 d-flex align-items-center justify-content-between" 
                style={{ 
                  backgroundColor: isCorrect ? 'rgba(25, 135, 84, 0.05)' : isNotAnswered ? 'rgba(108, 117, 125, 0.05)' : 'rgba(220, 53, 69, 0.05)',
                  borderLeft: `6px solid ${isCorrect ? '#198754' : isNotAnswered ? '#6c757d' : '#dc3545'}`
                }}>
                <span className="fw-bold text-secondary">Question {idx + 1}</span>
                <span className={`badge rounded-pill px-3 py-1.5 fw-bold d-flex align-items-center gap-1 fs-8 ${isCorrect ? 'bg-success text-white' : isNotAnswered ? 'bg-secondary text-white' : 'bg-danger text-white'}`}>
                  {isCorrect ? (
                    <><i className="bi bi-check-circle-fill"></i> Correct</>
                  ) : isNotAnswered ? (
                    <><i className="bi bi-dash-circle-fill"></i> Unanswered</>
                  ) : (
                    <><i className="bi bi-x-circle-fill"></i> Incorrect</>
                  )}
                </span>
              </div>
              
              <div className="card-body p-4" style={{ borderLeft: `6px solid ${isCorrect ? '#198754' : isNotAnswered ? '#6c757d' : '#dc3545'}` }}>
                <p className="fw-bold text-dark fs-6 mb-4">{q.questionText}</p>
                
                <div className="row g-3">
                  {/* Option A */}
                  <div className="col-md-6">
                    <div className={`p-3 rounded-3 border d-flex justify-content-between align-items-center
                      ${q.correctAnswer === 'A' ? 'bg-success bg-opacity-10 border-success border-2' : ''}
                      ${q.studentAnswer === 'A' && !isCorrect ? 'bg-danger bg-opacity-10 border-danger border-2' : ''}
                    `}>
                      <div>
                        <span className="fw-bold me-2 text-secondary">A.</span>
                        <span className="text-dark">{q.optionA}</span>
                      </div>
                      <div>
                        {q.correctAnswer === 'A' && <span className="badge bg-success rounded-pill px-2.5 py-1.5 fs-9 fw-bold border border-success me-1">Solution</span>}
                        {q.studentAnswer === 'A' && <span className={`badge ${isCorrect ? 'bg-success' : 'bg-danger'} rounded-pill px-2.5 py-1.5 fs-9 fw-bold`}>Chosen</span>}
                      </div>
                    </div>
                  </div>

                  {/* Option B */}
                  <div className="col-md-6">
                    <div className={`p-3 rounded-3 border d-flex justify-content-between align-items-center
                      ${q.correctAnswer === 'B' ? 'bg-success bg-opacity-10 border-success border-2' : ''}
                      ${q.studentAnswer === 'B' && !isCorrect ? 'bg-danger bg-opacity-10 border-danger border-2' : ''}
                    `}>
                      <div>
                        <span className="fw-bold me-2 text-secondary">B.</span>
                        <span className="text-dark">{q.optionB}</span>
                      </div>
                      <div>
                        {q.correctAnswer === 'B' && <span className="badge bg-success rounded-pill px-2.5 py-1.5 fs-9 fw-bold border border-success me-1">Solution</span>}
                        {q.studentAnswer === 'B' && <span className={`badge ${isCorrect ? 'bg-success' : 'bg-danger'} rounded-pill px-2.5 py-1.5 fs-9 fw-bold`}>Chosen</span>}
                      </div>
                    </div>
                  </div>

                  {/* Option C */}
                  <div className="col-md-6">
                    <div className={`p-3 rounded-3 border d-flex justify-content-between align-items-center
                      ${q.correctAnswer === 'C' ? 'bg-success bg-opacity-10 border-success border-2' : ''}
                      ${q.studentAnswer === 'C' && !isCorrect ? 'bg-danger bg-opacity-10 border-danger border-2' : ''}
                    `}>
                      <div>
                        <span className="fw-bold me-2 text-secondary">C.</span>
                        <span className="text-dark">{q.optionC}</span>
                      </div>
                      <div>
                        {q.correctAnswer === 'C' && <span className="badge bg-success rounded-pill px-2.5 py-1.5 fs-9 fw-bold border border-success me-1">Solution</span>}
                        {q.studentAnswer === 'C' && <span className={`badge ${isCorrect ? 'bg-success' : 'bg-danger'} rounded-pill px-2.5 py-1.5 fs-9 fw-bold`}>Chosen</span>}
                      </div>
                    </div>
                  </div>

                  {/* Option D */}
                  <div className="col-md-6">
                    <div className={`p-3 rounded-3 border d-flex justify-content-between align-items-center
                      ${q.correctAnswer === 'D' ? 'bg-success bg-opacity-10 border-success border-2' : ''}
                      ${q.studentAnswer === 'D' && !isCorrect ? 'bg-danger bg-opacity-10 border-danger border-2' : ''}
                    `}>
                      <div>
                        <span className="fw-bold me-2 text-secondary">D.</span>
                        <span className="text-dark">{q.optionD}</span>
                      </div>
                      <div>
                        {q.correctAnswer === 'D' && <span className="badge bg-success rounded-pill px-2.5 py-1.5 fs-9 fw-bold border border-success me-1">Solution</span>}
                        {q.studentAnswer === 'D' && <span className={`badge ${isCorrect ? 'bg-success' : 'bg-danger'} rounded-pill px-2.5 py-1.5 fs-9 fw-bold`}>Chosen</span>}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ViewMistakes;
