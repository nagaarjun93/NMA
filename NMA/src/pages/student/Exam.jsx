import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { getQuestions, submitResult } from '../../services/examService';
import { getFileUrl } from '../../services/api';


const Exam = () => {
  const [searchParams] = useSearchParams();
  const topicName = searchParams.get('topic') || '';
  const categoryName = searchParams.get('category') || '';
  const displayTitle = topicName || categoryName || 'Aptitude Assessment';

  const weeklyTestId = searchParams.get('weekly_test_id') || '';
  const customDuration = searchParams.get('duration') ? parseInt(searchParams.get('duration'), 10) * 60 : 0;
  const navigate = useNavigate();

  const [questions, setQuestions] = useState([]);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [flaggedQuestions, setFlaggedQuestions] = useState({});
  const [currentIdx, setCurrentIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [timeLeft, setTimeLeft] = useState(0);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const [showNotes, setShowNotes] = useState(false);
  const [scratchNotes, setScratchNotes] = useState('');

  const studentRaw = localStorage.getItem('student');
  const student = studentRaw ? JSON.parse(studentRaw) : { name: 'Alex Rivera', id: 'SLA-882941' };

  const selectedAnswersRef = useRef(selectedAnswers);
  const questionsRef = useRef(questions);
  const submittingRef = useRef(false);

  useEffect(() => {
    selectedAnswersRef.current = selectedAnswers;
  }, [selectedAnswers]);

  useEffect(() => {
    questionsRef.current = questions;
  }, [questions]);

  useEffect(() => {
    if (!categoryName && !topicName && !weeklyTestId) {
      setError('No assessment category, topic, or weekly test was specified.');
      setLoading(false);
      return;
    }

    const fetchQuestions = async () => {
      try {
        setLoading(true);
        setError('');
        const data = await getQuestions(categoryName, topicName, weeklyTestId);
        setQuestions(data || []);
        if (data && data.length > 0) {
          if (customDuration > 0) {
            setTimeLeft(customDuration);
          } else {
            setTimeLeft(data.length * 60);
          }
        }
      } catch (err) {
        console.error(err);
        setError(
          err.response?.data?.message ||
          (typeof err.response?.data === 'string' ? err.response?.data : null) ||
          'Failed to retrieve exam questions for this topic.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchQuestions();
  }, [categoryName, topicName, customDuration, weeklyTestId]);

  const doSubmit = useCallback(async (isTimeOut = false) => {
    if (submittingRef.current) return;
    submittingRef.current = true;
    setSubmitting(true);
    setSubmitError('');

    const currentQuestions = questionsRef.current;
    const currentAnswers = selectedAnswersRef.current;

    if (currentQuestions.length === 0) {
      submittingRef.current = false;
      setSubmitting(false);
      return;
    }

    const totalTime = customDuration > 0 ? customDuration : currentQuestions.length * 60;
    const timeTaken = totalTime - timeLeft;

    const payload = {
      category: categoryName,
      topic: topicName,
      answers: currentAnswers,
      time_taken: timeTaken,
    };

    if (weeklyTestId) {
      payload.weekly_test_id = parseInt(weeklyTestId, 10);
    }

    try {
      await submitResult(payload);
      navigate('/', { replace: true });
    } catch (err) {
      console.error('Exam submit failed:', err);
      const errorMsg = err.response?.data?.message ||
        err.response?.data ||
        'An error occurred submitting answers.';
      setSubmitError(typeof errorMsg === 'string' ? errorMsg : JSON.stringify(errorMsg));
      submittingRef.current = false;
      setSubmitting(false);
    }
  }, [categoryName, topicName, displayTitle, navigate, timeLeft, customDuration, weeklyTestId]);

  useEffect(() => {
    if (loading || error || questions.length === 0 || timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [loading, error, questions.length]);

  useEffect(() => {
    if (timeLeft === 0 && questions.length > 0 && !loading && !error) {
      doSubmit(true);
    }
  }, [timeLeft, questions.length, loading, error, doSubmit]);

  const handleOptionSelect = (optionKey) => {
    if (!currentQuestion) return;
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: optionKey,
    }));
  };

  const toggleFlagCurrent = () => {
    if (!currentQuestion) return;
    setFlaggedQuestions((prev) => ({
      ...prev,
      [currentQuestion.id]: !prev[currentQuestion.id],
    }));
  };

  const handleManualSubmit = () => {
    setShowConfirm(false);
    doSubmit(false);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-surface flex flex-col items-center justify-center p-8">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-on-surface-variant font-medium animate-pulse">Loading exam questions for {displayTitle}...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-surface flex flex-col items-center justify-center p-8">
        <div className="max-w-md w-full bg-error-container text-on-error-container p-8 rounded-xl border border-error/20 text-center">
          <span className="material-symbols-outlined text-[48px] text-error mb-4">lock_clock</span>
          <h3 className="text-title-md font-bold mb-2">Access Denied / Failed to Load</h3>
          <p className="text-body-md mb-6">{error}</p>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-3 bg-primary text-white font-bold rounded-lg hover:opacity-90 transition-all"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="min-h-screen bg-surface flex flex-col items-center justify-center p-8 text-center">
        <span className="material-symbols-outlined text-[48px] text-outline mb-2">find_in_page</span>
        <h3 className="text-title-md font-bold text-on-surface mb-2">No Questions Found for Topic</h3>
        <p className="text-body-md text-on-surface-variant mb-6">No questions are currently seeded for topic: "{displayTitle}".</p>
        <button
          onClick={() => navigate('/')}
          className="px-6 py-3 bg-primary text-white font-bold rounded-lg"
        >
          Choose Another Topic
        </button>
      </div>
    );
  }

  const currentQuestion = questions[currentIdx];
  const isLastQuestion = currentIdx === questions.length - 1;
  const answeredCount = Object.keys(selectedAnswers).length;
  const progressPercent = Math.round((answeredCount / questions.length) * 100);
  const isCurrentFlagged = currentQuestion ? !!flaggedQuestions[currentQuestion.id] : false;
  const currentSelectedOption = currentQuestion ? selectedAnswers[currentQuestion.id] : null;

  const currentFilePath = currentQuestion ? (currentQuestion.file_path || currentQuestion.filePath) : null;
  const isImageFile = currentFilePath && /\.(png|jpe?g|gif|webp|svg)$/i.test(currentFilePath);

  return (
    <div className="bg-surface text-on-surface antialiased min-h-screen flex flex-col overflow-x-hidden">
      {/* Confirmation Modal */}
      {showConfirm && (
        <div className="fixed inset-0 z-[100] bg-black/50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white rounded-xl p-5 sm:p-8 max-w-md w-full border border-border-subtle shadow-2xl animate-fade-in my-auto">
            <div className="flex items-center gap-3 text-locked-warning mb-3 sm:mb-4">
              <span className="material-symbols-outlined text-[28px] sm:text-[32px]">warning</span>
              <h3 className="text-title-md font-bold text-on-surface">Submit Assessment?</h3>
            </div>
            <p className="text-body-md text-on-surface-variant mb-4 text-sm sm:text-base">
              You have answered <strong className="text-primary">{answeredCount}</strong> of <strong>{questions.length}</strong> questions.
              {answeredCount < questions.length && (
                <span className="block mt-2 text-error font-medium">
                  {questions.length - answeredCount} question(s) remain unanswered!
                </span>
              )}
            </p>
            <div className="flex flex-col-reverse sm:flex-row justify-end gap-2.5 sm:gap-3 pt-4 border-t border-border-subtle">
              <button
                onClick={() => setShowConfirm(false)}
                className="w-full sm:w-auto px-5 py-2.5 border border-border-subtle rounded-lg font-bold hover:bg-surface-container transition-colors text-xs sm:text-sm text-center"
              >
                Continue Exam
              </button>
              <button
                onClick={handleManualSubmit}
                disabled={submitting}
                className="w-full sm:w-auto px-6 py-2.5 bg-primary text-white rounded-lg font-bold hover:opacity-90 transition-colors text-xs sm:text-sm text-center"
              >
                {submitting ? 'Submitting...' : 'Yes, Submit Test'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Scratchpad Modal */}
      {showNotes && (
        <div className="fixed inset-0 z-[90] bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl p-6 max-w-md w-full border border-border-subtle shadow-2xl">
            <div className="flex justify-between items-center mb-4">
              <h4 className="font-bold text-primary flex items-center gap-2">
                <span className="material-symbols-outlined">edit_note</span> Scratchpad
              </h4>
              <button onClick={() => setShowNotes(false)} className="text-on-surface-variant hover:text-error">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <textarea
              value={scratchNotes}
              onChange={(e) => setScratchNotes(e.target.value)}
              placeholder="Use this space for rough work..."
              className="w-full h-48 p-4 bg-surface-container rounded-lg border border-border-subtle focus:ring-2 focus:ring-primary text-body-md font-mono"
            ></textarea>
            <div className="flex justify-end mt-4">
              <button
                onClick={() => setShowNotes(false)}
                className="px-5 py-2 bg-primary text-white rounded-lg font-bold"
              >
                Close Notepad
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Top Navigation */}
      <header className="fixed top-0 left-0 w-full z-50 flex justify-between items-center px-3 sm:px-gutter h-16 bg-surface border-b border-border-subtle shadow-sm">
        <div className="flex items-center gap-2 sm:gap-4">
          <span className="text-title-md font-title-md font-bold text-primary text-sm sm:text-base">SLA SkillUp</span>
          <div className="h-6 w-px bg-border-subtle hidden md:block"></div>
          <span className="text-body-md font-body-md text-on-surface-variant hidden md:block">
            Topic: {displayTitle}
          </span>
        </div>
        <div className="flex items-center gap-2 sm:gap-4">
          <div
            className={`flex items-center gap-1.5 px-2.5 sm:px-4 py-1.5 rounded-lg font-bold text-white transition-all ${
              timeLeft < 60 ? 'bg-error animate-pulse' : 'bg-primary'
            }`}
          >
            <span className="material-symbols-outlined text-white text-[18px]">timer</span>
            <span className="text-sm sm:text-base font-mono">
              {formatTime(timeLeft)}
            </span>
          </div>
          <button
            onClick={() => setShowConfirm(true)}
            disabled={submitting}
            className="flex items-center gap-1 px-2.5 sm:px-4 py-1.5 border border-error text-error font-bold rounded-lg hover:bg-error-container transition-colors text-xs sm:text-sm"
          >
            <span className="material-symbols-outlined text-[18px]">exit_to_app</span>
            <span className="font-label-md">{submitting ? 'Submitting...' : 'Submit'}</span>
          </button>
        </div>
      </header>

      {/* Mobile Horizontal Question Navigator Bar (visible on mobile/tablet below lg breakpoint) */}
      <div className="lg:hidden fixed top-16 left-0 w-full z-40 bg-surface-container-low border-b border-border-subtle px-3 py-2 flex items-center gap-2 overflow-x-auto whitespace-nowrap shadow-xs">
        <span className="text-[11px] font-bold text-on-surface-variant uppercase shrink-0 me-1">Q:</span>
        {questions.map((q, idx) => {
          const isCurrent = idx === currentIdx;
          const isAnswered = selectedAnswers[q.id] !== undefined;
          const isFlagged = !!flaggedQuestions[q.id];

          let itemClass = 'bg-surface-container-high border border-border-subtle text-on-surface-variant';
          if (isCurrent) {
            itemClass = 'border-2 border-primary text-primary bg-white shadow-sm';
          } else if (isFlagged) {
            itemClass = 'bg-locked-warning text-white';
          } else if (isAnswered) {
            itemClass = 'bg-completed-success text-white';
          }

          return (
            <button
              key={q.id}
              onClick={() => setCurrentIdx(idx)}
              className={`shrink-0 w-9 h-9 rounded-lg flex items-center justify-center font-bold text-xs transition-all ${itemClass}`}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>

      {/* Main Exam Layout */}
      <div className="flex flex-1 pt-[116px] lg:pt-16 h-full overflow-hidden">
        {/* Sidebar */}
        <aside className="hidden lg:flex fixed left-0 top-16 h-[calc(100vh-64px)] w-80 z-40 flex-col p-6 bg-surface-container-low border-r border-border-subtle overflow-y-auto">
          <div className="mb-6">
            <h3 className="text-label-md font-label-md text-on-surface-variant uppercase tracking-wider mb-4">Question Navigator</h3>
            
            <div className="grid grid-cols-2 gap-3 mb-6">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-completed-success"></div>
                <span className="text-xs font-label-md text-on-surface-variant">Answered</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-locked-warning"></div>
                <span className="text-xs font-label-md text-on-surface-variant">Flagged</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-surface-container-high border border-outline-variant"></div>
                <span className="text-xs font-label-md text-on-surface-variant">Unvisited</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full border-2 border-primary"></div>
                <span className="text-xs font-label-md text-on-surface-variant">Current</span>
              </div>
            </div>

            <div className="grid grid-cols-5 gap-3">
              {questions.map((q, idx) => {
                const isCurrent = idx === currentIdx;
                const isAnswered = selectedAnswers[q.id] !== undefined;
                const isFlagged = !!flaggedQuestions[q.id];

                let itemClass = 'bg-surface-container-high border border-border-subtle text-on-surface-variant';
                if (isCurrent) {
                  itemClass = 'border-2 border-primary text-primary bg-white';
                } else if (isFlagged) {
                  itemClass = 'bg-locked-warning text-white';
                } else if (isAnswered) {
                  itemClass = 'bg-completed-success text-white';
                }

                return (
                  <button
                    key={q.id}
                    onClick={() => setCurrentIdx(idx)}
                    className={`question-grid-item w-10 h-10 rounded-lg flex items-center justify-center font-bold text-label-md transition-all ${itemClass}`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-auto pt-6 border-t border-border-subtle flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-primary-fixed border-2 border-primary flex items-center justify-center text-primary font-bold">
              {student.name ? student.name.split(' ').map(n=>n[0]).join('') : 'ST'}
            </div>
            <div>
              <p className="text-label-md font-bold text-on-surface">{student.name || 'Candidate'}</p>
              <p className="text-[12px] text-on-surface-variant">ID: {student.id || student.email || 'SLA-882941'}</p>
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 lg:ml-80 p-6 md:p-8 overflow-y-auto flex justify-center bg-background">
          <div className="w-full max-w-container-max flex flex-col gap-8">
            {submitError && (
              <div className="p-4 bg-error-container text-on-error-container rounded-xl border border-error/20 font-medium">
                {submitError}
              </div>
            )}

            {currentQuestion && (
              <div className="bg-surface-container-lowest border border-border-subtle rounded-xl p-6 md:p-8 shadow-sm animate-fade-in">
                <div className="flex justify-between items-start mb-6">
                  <span className="px-3 py-1 bg-secondary-container text-on-secondary-container rounded-full text-xs font-bold uppercase tracking-wider">
                    TOPIC: {displayTitle.toUpperCase()}
                  </span>
                  <div className="flex items-center gap-2 text-on-surface-variant">
                    <span className="material-symbols-outlined text-sm text-secondary">stars</span>
                    <span className="text-label-md font-label-md">1.0 Point</span>
                  </div>
                </div>

                <h2 className="text-title-md md:text-[22px] font-title-md mb-6 leading-relaxed font-semibold text-on-surface">
                  {currentIdx + 1}. {currentQuestion.question_text || currentQuestion.questionText}
                </h2>

                {/* Display Supporting File Attachment if present */}
                {currentFilePath && (
                  <div className="mb-6 p-4 bg-surface-container rounded-xl border border-border-subtle">
                    {isImageFile ? (
                      <div className="max-w-md">
                        <p className="text-xs font-bold text-primary mb-2 flex items-center gap-1">
                          <span className="material-symbols-outlined text-[16px]">image</span> Attached Figure / Reference:
                        </p>
                        <img
                          src={getFileUrl(currentFilePath)}
                          alt="Supporting diagram"
                          className="max-h-64 rounded-lg object-contain border border-border-subtle"
                        />
                      </div>
                    ) : (
                      <div className="flex items-center gap-3">
                        <span className="material-symbols-outlined text-[28px] text-primary">description</span>
                        <div>
                          <p className="text-xs font-bold text-on-surface">Supporting Document Attached</p>
                          <a
                            href={getFileUrl(currentFilePath)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-secondary font-bold underline hover:opacity-80"
                          >
                            Download / View File ({currentFilePath.split('/').pop()})
                          </a>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Options */}
                <div className="space-y-4 mb-10">
                  {[
                    { key: 'A', text: currentQuestion.option_a || currentQuestion.optionA },
                    { key: 'B', text: currentQuestion.option_b || currentQuestion.optionB },
                    { key: 'C', text: currentQuestion.option_c || currentQuestion.optionC },
                    { key: 'D', text: currentQuestion.option_d || currentQuestion.optionD },
                  ].map((opt) => {
                    const isSelected = currentSelectedOption === opt.key;
                    return (
                      <button
                        key={opt.key}
                        onClick={() => handleOptionSelect(opt.key)}
                        className={`option-card w-full text-left p-5 border border-border-subtle rounded-xl flex items-center gap-4 transition-all group ${
                          isSelected ? 'selected' : ''
                        }`}
                      >
                        <div
                          className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold transition-colors ${
                            isSelected
                              ? 'bg-primary text-white'
                              : 'bg-surface-container border border-border-subtle text-on-surface group-hover:bg-secondary group-hover:text-white'
                          }`}
                        >
                          {opt.key}
                        </div>
                        <span className="text-body-md font-body-md flex-1 text-on-surface">{opt.text}</span>
                        <span
                          className={`material-symbols-outlined text-primary transition-opacity ${
                            isSelected ? 'opacity-100' : 'opacity-0'
                          }`}
                        >
                          check_circle
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Footer Controls */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-6 border-t border-border-subtle">
                  <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto">
                    <button
                      onClick={() => setCurrentIdx((p) => Math.max(0, p - 1))}
                      disabled={currentIdx === 0}
                      className="flex-1 sm:flex-initial px-3 sm:px-6 py-2.5 sm:py-3 border border-primary text-primary font-bold text-xs sm:text-sm rounded-lg hover:bg-surface-container-low transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
                    >
                      <span className="material-symbols-outlined text-[18px] sm:text-[20px]">arrow_back</span>
                      Previous
                    </button>
                    <button
                      onClick={toggleFlagCurrent}
                      className={`flex-1 sm:flex-initial px-3 sm:px-6 py-2.5 sm:py-3 border font-bold text-xs sm:text-sm rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                        isCurrentFlagged
                          ? 'bg-locked-warning text-white border-locked-warning'
                          : 'border-locked-warning text-locked-warning hover:bg-orange-50'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[18px] sm:text-[20px]">flag</span>
                      <span>{isCurrentFlagged ? 'Flagged' : 'Flag for Review'}</span>
                    </button>
                  </div>

                  {isLastQuestion ? (
                    <button
                      onClick={() => setShowConfirm(true)}
                      disabled={submitting}
                      className="w-full sm:w-auto px-6 sm:px-8 py-2.5 sm:py-3 bg-completed-success text-white font-bold text-xs sm:text-sm rounded-lg hover:opacity-90 shadow-md transition-all flex items-center justify-center gap-2"
                    >
                      <span>{submitting ? 'Submitting...' : 'Finish & Submit'}</span>
                      <span className="material-symbols-outlined text-[18px] sm:text-[20px]">check_circle</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => setCurrentIdx((p) => Math.min(questions.length - 1, p + 1))}
                      className="w-full sm:w-auto px-6 sm:px-10 py-2.5 sm:py-3 bg-primary text-white font-bold text-xs sm:text-sm rounded-lg hover:opacity-90 shadow-md shadow-primary/20 transition-all flex items-center justify-center gap-2"
                    >
                      <span>Save &amp; Next</span>
                      <span className="material-symbols-outlined text-[18px] sm:text-[20px]">arrow_forward</span>
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Guidance Bento */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-6 bg-surface-container rounded-xl border border-border-subtle">
                <div className="flex items-center gap-3 mb-2 text-primary">
                  <span className="material-symbols-outlined">info</span>
                  <h4 className="font-bold text-label-md">Instructions</h4>
                </div>
                <p className="text-on-surface-variant text-body-md leading-relaxed">
                  Save your response before moving to the next question. Flagged questions can be reviewed from the navigator palette.
                </p>
              </div>

              <div className="p-6 bg-surface-container rounded-xl border border-border-subtle">
                <div className="flex items-center gap-3 mb-2 text-secondary">
                  <span className="material-symbols-outlined">edit_note</span>
                  <h4 className="font-bold text-label-md">Exam Tools</h4>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setShowNotes(true)}
                    className="p-2.5 bg-white rounded-lg border border-border-subtle hover:bg-primary-container hover:text-white transition-colors flex items-center gap-1.5 font-bold text-xs"
                  >
                    <span className="material-symbols-outlined text-[18px]">edit_note</span> Scratchpad
                  </button>
                </div>
              </div>

              <div className="p-6 bg-surface-container rounded-xl border border-border-subtle">
                <div className="flex items-center gap-3 mb-2 text-completed-success">
                  <span className="material-symbols-outlined">check_circle</span>
                  <h4 className="font-bold text-label-md">Progress</h4>
                </div>
                <div className="w-full bg-white rounded-full h-2.5 mt-4 border border-border-subtle overflow-hidden">
                  <div
                    className="bg-completed-success h-full rounded-full transition-all duration-500"
                    style={{ width: `${progressPercent}%` }}
                  ></div>
                </div>
                <p className="text-xs text-on-surface-variant mt-2 font-medium">
                  {answeredCount} of {questions.length} answered ({progressPercent}%)
                </p>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Exam;
