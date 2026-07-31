import React from 'react';

const ScoreSummary = ({
  score = 0,
  total = 0,
  timeTaken = 0,
  passStatus = null,
}) => {
  const percentage = total > 0 ? Math.round((score / total) * 100) : 0;
  const status = passStatus || (percentage >= 50 ? 'PASS' : 'FAIL');
  const isPassed = status === 'PASS';

  // Format time taken
  const formatTimeTaken = (seconds) => {
    if (!seconds || seconds <= 0) return 'N/A';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    if (mins > 0) {
      return `${mins}m ${secs}s`;
    }
    return `${secs}s`;
  };

  return (
    <div className="d-flex flex-column align-items-center text-center p-3">
      {/* Pass / Fail Status Badge */}
      <div className="mb-4">
        {isPassed ? (
          <span className="badge bg-success bg-opacity-10 text-success border border-success-subtle px-4 py-2.5 rounded-pill fs-6 fw-extrabold uppercase shadow-sm">
            <i className="bi bi-check-circle-fill me-2"></i> PASS
          </span>
        ) : (
          <span className="badge bg-danger bg-opacity-10 text-danger border border-danger-subtle px-4 py-2.5 rounded-pill fs-6 fw-extrabold uppercase shadow-sm">
            <i className="bi bi-x-circle-fill me-2"></i> FAIL
          </span>
        )}
      </div>

      {/* Confirmation Icon & Text */}
      <div className="w-20 h-20 rounded-circle bg-primary bg-opacity-10 text-primary d-inline-flex align-items-center justify-center mb-3">
        <i className="bi bi-journal-check fs-1"></i>
      </div>
      
      <h4 className="fw-extrabold text-dark mb-2">Test Submitted Successfully</h4>
      <p className="text-muted small max-w-md mx-auto mb-4">
        Your answers have been recorded in the system database. Detailed marks and evaluations are available via administrator review.
      </p>

      {/* Grid of Non-Numeric Metric Details */}
      <div className="row g-3 w-100 my-2">
        <div className="col-6">
          <div className="p-3 bg-light rounded-3 border text-center">
            <span className="text-muted fs-7 d-block mb-1 font-monospace uppercase">Submission Status</span>
            <span className="fw-bold text-success fs-6">Recorded</span>
          </div>
        </div>
        <div className="col-6">
          <div className="p-3 bg-light rounded-3 border text-center">
            <span className="text-muted fs-7 d-block mb-1 font-monospace uppercase">Time Taken</span>
            <span className="fw-bold text-dark fs-6">{formatTimeTaken(timeTaken)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ScoreSummary;
