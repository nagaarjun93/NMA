import React, { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import ScoreSummary from '../../components/ScoreSummary';

const Result = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const state = location.state || {};
  const {
    score = null,
    total = null,
    category = '',
    timedOut = false,
    correct_answers = null,
    wrong_answers = null,
    time_taken = 0,
    pass_status = null,
  } = state;

  useEffect(() => {
    // If no score data is present, navigate back to home page.
    if (score === null || total === null) {
      navigate('/', { replace: true });
    }
  }, [score, total, navigate]);

  if (score === null || total === null) {
    return null;
  }

  return (
    <div className="container py-5 my-md-4">
      <div className="row justify-content-center">
        <div className="col-md-8 col-lg-7 animate-fade-in">
          <div className="card border-0 shadow-lg rounded-4 p-3 p-md-5 overflow-hidden position-relative">
            <div className="position-absolute top-0 start-0 w-100" style={{ height: '6px', backgroundColor: '#14217f' }}></div>

            <div className="text-center mb-4">
              <h3 className="fw-bold text-dark mb-1">Assessment Complete</h3>
              <p className="text-secondary small mb-0">{category} Assessment Module</p>
              {timedOut && (
                <div className="d-inline-flex align-items-center bg-warning bg-opacity-10 text-warning border border-warning-subtle py-2 px-3 mt-3 rounded-pill small">
                  <i className="bi bi-alarm-fill me-2 fs-6"></i>
                  <span className="fw-semibold">Timer Expired. Autocompleted results shown.</span>
                </div>
              )}
            </div>

            {/* <ScoreSummary
              score={score}
              total={total}
              correctAnswers={correct_answers}
              wrongAnswers={wrong_answers}
              timeTaken={time_taken}
              passStatus={pass_status}
            /> */}

            <div className="d-flex justify-content-center mt-5">
              <button
                onClick={() => navigate('/')}
                className="btn btn-primary rounded-pill px-5 py-3 fw-bold shadow-sm d-inline-flex align-items-center gap-2"
                style={{ backgroundColor: '#14217f', borderColor: '#14217f' }}
              >
                <span className="material-symbols-outlined text-[20px]">home</span>
                Home
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Result;
