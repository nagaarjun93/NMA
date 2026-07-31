import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { checkStudentMockAccess, getMockExamData, submitMockExam } from '../../services/examService';

const StudentMockExam = () => {
  const [loading, setLoading] = useState(true);
  const [eligible, setEligible] = useState(false);
  const [accessChecked, setAccessChecked] = useState(false);
  const [hasAttempted, setHasAttempted] = useState(false);
  const [error, setError] = useState('');

  // Start & Exam State
  const [isStarted, setIsStarted] = useState(false);
  const [starting, setStarting] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [settings, setSettings] = useState({ durationMinutes: 45, passingMarks: 35 });
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});

  // Timer State
  const [timeLeft, setTimeLeft] = useState(0); // seconds
  const [isSubmitting, setIsSubmitting] = useState(false);
  const startTimeRef = useRef(Date.now());

  const navigate = useNavigate();

  useEffect(() => {
    initAccessCheck();
  }, []);

  // 1. On Mount: ONLY check access eligibility and attempt status. Do NOT fetch questions or start timer.
  const initAccessCheck = async () => {
    setLoading(true);
    setError('');
    try {
      const accessRes = await checkStudentMockAccess();
      setAccessChecked(true);

      if (!accessRes?.access_enabled) {
        setEligible(false);
        setLoading(false);
        return;
      }

      setEligible(true);

      if (accessRes.has_attempted) {
        setHasAttempted(true);
      }
    } catch (err) {
      console.error(err);
      if (err.response?.status === 403) {
        setEligible(false);
      } else {
        setError(err.response?.data?.message || 'Failed to verify Mock Test access permissions.');
      }
    } finally {
      setLoading(false);
    }
  };

  // 2. On "Start Mock Test" Click: Fetch questions, initialize timer, and start exam.
  const handleStartExam = async () => {
    setStarting(true);
    setError('');
    try {
      const examData = await getMockExamData();
      const qList = examData.questions || [];
      const sObj = examData.settings || {};

      const durationMins = sObj.duration_minutes || sObj.durationMinutes || 45;
      setQuestions(qList);
      setSettings({
        durationMinutes: durationMins,
        passingMarks: sObj.passing_marks || sObj.passingMarks || 35
      });

      if (qList.length > 0) {
        const totalSec = durationMins * 60;
        setTimeLeft(totalSec);
        startTimeRef.current = Date.now();
        setIsStarted(true);
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to load Mock Test questions.');
    } finally {
      setStarting(false);
    }
  };

  // Timer Countdown Effect: Starts ONLY after isStarted is set to true
  useEffect(() => {
    if (!eligible || !isStarted || questions.length === 0 || timeLeft <= 0 || isSubmitting) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleAutoSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [eligible, isStarted, questions.length, timeLeft, isSubmitting]);

  const handleSelectAnswer = (qId, optionKey) => {
    setAnswers((prev) => ({
      ...prev,
      [qId]: optionKey
    }));
  };

  const handleAutoSubmit = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    await executeSubmission();
  };

  const handleSubmitClick = async () => {
    const answeredCount = Object.keys(answers).length;
    const totalCount = questions.length;
    if (window.confirm(`Are you sure you want to submit your Mock Test?\nAnswered: ${answeredCount} / ${totalCount} questions.`)) {
      setIsSubmitting(true);
      await executeSubmission();
    }
  };

  const executeSubmission = async () => {
    try {
      const timeSpentSec = Math.max(1, Math.floor((Date.now() - startTimeRef.current) / 1000));
      await submitMockExam({
        answers,
        time_taken: timeSpentSec
      });
      navigate('/', { replace: true });
    } catch (err) {
      console.error(err);
      alert('Error submitting Mock Test. Please try again.');
      setIsSubmitting(false);
    }
  };

  const formatTimer = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-light py-5">
        <div className="spinner-border text-primary" role="status" style={{ width: '3rem', height: '3rem' }}></div>
        <p className="text-secondary fw-semibold mt-3">Verifying Mock Test Eligibility...</p>
      </div>
    );
  }

  // ELIGIBILITY CHECK: Display "Access Restricted" if permission disabled
  if (accessChecked && !eligible) {
    return (
      <div className="container py-5 my-5">
        <div className="max-w-xl mx-auto text-center card border-0 shadow-lg rounded-4 p-5 bg-white">
          <div className="w-16 h-16 rounded-circle bg-danger-subtle text-danger d-inline-flex align-items-center justify-center mb-4">
            <i className="bi bi-shield-lock-fill fs-2"></i>
          </div>
          <h3 className="fw-bold text-dark mb-2">Access Restricted</h3>
          <p className="text-secondary fs-5 mb-4">You are not eligible for the Mock Test.</p>
          <p className="text-muted small mb-4">
            Mock Test permissions must be explicitly granted by the administrator. Please contact your administrator for access.
          </p>
          <button onClick={() => navigate('/student/categories')} className="btn btn-primary rounded-pill px-4 fw-bold shadow-sm">
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container py-5 my-5">
        <div className="alert alert-danger p-4 rounded-4 shadow-sm text-center max-w-lg mx-auto">
          <i className="bi bi-exclamation-triangle-fill fs-3 me-2"></i>
          <h5 className="fw-bold mt-2">{error}</h5>
          <button onClick={() => navigate('/student/categories')} className="btn btn-outline-danger mt-3 rounded-pill px-4">
            Return to Assessments
          </button>
        </div>
      </div>
    );
  }

  // 1. ALREADY ATTEMPTED LANDING VIEW
  if (hasAttempted) {
    return (
      <div className="container py-5 my-md-4">
        <div className="max-w-2xl mx-auto animate-fade-in">
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#1E293B] via-[#0F172A] to-[#1E1B4B] text-white p-6 md:p-8 shadow-xl border border-white/10">
            <h2 className="text-2xl md:text-3xl font-extrabold text-white mb-3">General Aptitude Mock Test</h2>
            <p className="text-slate-300 text-sm mb-6">
              You have already submitted your attempt for the Mock Test. Single attempt is allowed per candidate.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                onClick={() => navigate('/')}
                className="px-6 py-3 bg-emerald-500 hover:bg-emerald-400 text-white font-extrabold text-sm rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
              >
                <span className="material-symbols-outlined text-[18px]">home</span>
                Back to Home
              </button>
              <button
                onClick={() => navigate('/student/categories')}
                className="px-6 py-3 bg-white/10 hover:bg-white/20 text-white font-bold text-sm rounded-xl border border-white/20 transition-all flex items-center justify-center gap-2"
              >
                <span className="material-symbols-outlined text-[18px]">arrow_back</span>
                Back to Assessments
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 2. INTERMEDIATE LANDING VIEW (BEFORE START)
  if (!isStarted) {
    return (
      <div className="container py-5 my-md-4">
        <div className="max-w-2xl mx-auto animate-fade-in">
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#1E293B] via-[#0F172A] to-[#1E1B4B] text-white p-6 md:p-8 shadow-xl border border-white/10">
            <h2 className="text-2xl md:text-3xl font-extrabold text-white mb-6">General Aptitude Mock Test</h2>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                onClick={handleStartExam}
                disabled={starting}
                className="px-8 py-3.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-extrabold text-sm rounded-xl shadow-lg shadow-emerald-500/25 transition-all transform hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2"
              >
                {starting ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                    Loading Test...
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-[20px]">play_circle</span>
                    Start Mock Test
                  </>
                )}
              </button>
              <button
                onClick={() => navigate('/student/categories')}
                disabled={starting}
                className="px-6 py-3.5 bg-white/10 hover:bg-white/20 text-white font-bold text-sm rounded-xl border border-white/20 transition-all flex items-center justify-center gap-2"
              >
                Back to Assessment Portal
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="container py-5 my-5">
        <div className="card border-0 shadow-md rounded-4 p-5 text-center bg-white max-w-lg mx-auto">
          <i className="bi bi-inbox fs-1 text-muted mb-3"></i>
          <h4 className="fw-bold text-dark">Mock Test Questions Not Ready</h4>
          <p className="text-secondary small mb-4">The administrator has not uploaded questions for the Mock Test yet.</p>
          <button onClick={() => navigate('/student/categories')} className="btn btn-secondary rounded-pill px-4">
            Back to Categories
          </button>
        </div>
      </div>
    );
  }

  const currentQ = questions[currentIndex];
  const currentAnswer = answers[currentQ.id];

  // 3. EXAM VIEW (RUNS ONLY AFTER START BUTTON IS CLICKED)
  return (
    <div className="min-h-screen bg-light py-4">
      {/* HEADER BAR */}
      <header className="bg-white border-bottom shadow-sm sticky-top z-10 py-3 px-4">
        <div className="container d-flex align-items-center justify-content-between flex-wrap gap-2">
          <div className="d-flex align-items-center gap-3">
            <span className="badge bg-primary text-white rounded-pill px-3 py-1 fw-bold">Mock Test</span>
            <h5 className="fw-bold text-dark mb-0">General Aptitude Assessment</h5>
          </div>

          <div className="d-flex align-items-center gap-4">
            {/* TIMER DISPLAY */}
            <div className={`d-flex align-items-center px-3 py-1.5 rounded-pill font-monospace fw-bold border ${timeLeft <= 300 ? 'bg-danger text-white border-danger animate-pulse' : 'bg-light text-dark border-secondary-subtle'}`}>
              <i className="bi bi-stopwatch-fill me-2"></i>
              <span className="fs-5">{formatTimer(timeLeft)}</span>
            </div>

            <button
              onClick={handleSubmitClick}
              disabled={isSubmitting}
              className="btn btn-success px-4 rounded-pill fw-bold shadow-sm"
            >
              {isSubmitting ? 'Submitting...' : 'Submit Test'}
            </button>
          </div>
        </div>
      </header>

      {/* EXAM BODY */}
      <div className="container my-4">
        <div className="row g-4">
          {/* LEFT: QUESTION & OPTIONS */}
          <div className="col-lg-8">
            <div className="card border-0 shadow-sm rounded-4 p-4 p-md-5 bg-white">
              <div className="d-flex align-items-center justify-content-between mb-4 border-bottom pb-3">
                <span className="text-secondary fw-semibold small">
                  Question {currentIndex + 1} of {questions.length}
                </span>
                <span className="badge bg-secondary-subtle text-secondary rounded-pill px-3 py-1">
                  1 Mark
                </span>
              </div>

              <h4 className="fw-bold text-dark mb-4 leading-relaxed" style={{ fontSize: '1.25rem' }}>
                {currentQ.question_text || currentQ.questionText}
              </h4>

              {/* OPTIONS LIST */}
              <div className="space-y-3 mb-5">
                {[
                  { key: 'A', text: currentQ.option_a || currentQ.optionA },
                  { key: 'B', text: currentQ.option_b || currentQ.optionB },
                  { key: 'C', text: currentQ.option_c || currentQ.optionC },
                  { key: 'D', text: currentQ.option_d || currentQ.optionD }
                ].map((opt) => {
                  const isSelected = currentAnswer === opt.key;
                  return (
                    <div
                      key={opt.key}
                      onClick={() => handleSelectAnswer(currentQ.id, opt.key)}
                      className={`p-3 rounded-3 border transition-all cursor-pointer d-flex align-items-center ${
                        isSelected
                          ? 'border-primary bg-primary-subtle text-primary fw-bold shadow-sm'
                          : 'border-light-subtle bg-white text-dark hover:bg-light'
                      }`}
                    >
                      <span className={`w-8 h-8 rounded-circle d-inline-flex align-items-center justify-center me-3 font-bold ${
                        isSelected ? 'bg-primary text-white' : 'bg-light text-secondary border'
                      }`}>
                        {opt.key}
                      </span>
                      <span className="fs-6">{opt.text}</span>
                    </div>
                  );
                })}
              </div>

              {/* NAVIGATION BUTTONS */}
              <div className="d-flex align-items-center justify-content-between pt-3 border-top">
                <button
                  onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
                  disabled={currentIndex === 0}
                  className="btn btn-outline-secondary rounded-pill px-4 fw-semibold"
                >
                  <i className="bi bi-chevron-left me-1"></i> Previous
                </button>

                <span className="text-muted small">
                  {Object.keys(answers).length} of {questions.length} Answered
                </span>

                <button
                  onClick={() => setCurrentIndex((prev) => Math.min(questions.length - 1, prev + 1))}
                  disabled={currentIndex === questions.length - 1}
                  className="btn btn-primary rounded-pill px-4 fw-bold"
                  style={{ backgroundColor: '#2f3b96', borderColor: '#2f3b96' }}
                >
                  Next <i className="bi bi-chevron-right ms-1"></i>
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT: QUESTION PALETTE GRID */}
          <div className="col-lg-4">
            <div className="card border-0 shadow-sm rounded-4 p-4 bg-white sticky-top" style={{ top: '90px' }}>
              <h6 className="fw-bold text-dark mb-3">Question Navigation</h6>
              <div className="d-flex gap-3 mb-3 small text-muted">
                <div className="d-flex align-items-center gap-1">
                  <span className="w-3 h-3 rounded-circle bg-success d-inline-block"></span> Answered
                </div>
                <div className="d-flex align-items-center gap-1">
                  <span className="w-3 h-3 rounded-circle bg-light border d-inline-block"></span> Unanswered
                </div>
              </div>

              <div className="d-flex flex-wrap gap-2 mb-4" style={{ maxHeight: '280px', overflowY: 'auto' }}>
                {questions.map((q, idx) => {
                  const isAnswered = !!answers[q.id];
                  const isCurrent = idx === currentIndex;
                  return (
                    <button
                      key={q.id}
                      onClick={() => setCurrentIndex(idx)}
                      className={`btn btn-sm rounded-3 fw-bold ${
                        isCurrent
                          ? 'btn-primary shadow-sm ring-2 ring-primary'
                          : isAnswered
                            ? 'btn-success text-white'
                            : 'btn-outline-secondary'
                      }`}
                      style={{ width: '42px', height: '42px' }}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              <button
                onClick={handleSubmitClick}
                disabled={isSubmitting}
                className="btn btn-outline-success w-100 rounded-pill fw-bold py-2"
              >
                Submit Final Exam
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentMockExam;
