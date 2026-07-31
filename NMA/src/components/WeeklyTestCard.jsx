import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getActiveWeeklyTest } from '../services/examService';
import { useAuth } from '../context/AuthContext';

const WeeklyTestCard = () => {
  const [weeklyTestInfo, setWeeklyTestInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const { isStudent } = useAuth();
  const navigate = useNavigate();

  const fetchActiveWeekly = async () => {
    try {
      setLoading(true);
      const data = await getActiveWeeklyTest();
      if (data && data.weekly_test) {
        setWeeklyTestInfo(data);
      } else {
        setWeeklyTestInfo(null);
      }
    } catch (err) {
      console.error('Failed to load current weekly test', err);
      setWeeklyTestInfo(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActiveWeekly();
  }, []);

  if (loading) {
    return (
      <div className="bg-surface-container-low border border-border-subtle rounded-2xl p-6 mb-8 text-center animate-pulse">
        <div className="spinner-border spinner-border-sm text-primary me-2" role="status"></div>
        <span className="text-secondary small font-medium">Checking active weekly test schedule...</span>
      </div>
    );
  }

  if (!weeklyTestInfo || !weeklyTestInfo.weekly_test) {
    return null; // No weekly test active or scheduled
  }

  const { weekly_test, question_count, completed, score, total, percentage, pass_status, result_id } = weeklyTestInfo;
  const status = weekly_test.status || (weekly_test.active ? 'Live' : 'Completed');
  const isLive = status === 'Live';
  const isUpcoming = status === 'Upcoming';
  const isCompleted = status === 'Completed' || completed;

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <section className="mb-10 animate-fade-in">
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#1E293B] via-[#0F172A] to-[#1E1B4B] text-white p-6 md:p-8 shadow-xl border border-white/10">
        {/* Glow effects */}
        <div className="absolute -top-24 -right-24 w-72 h-72 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="flex-1">
            {/* Top Badge & Status */}
            <div className="flex flex-wrap items-center gap-3 mb-3">
              <span className="px-3 py-1 bg-white/10 backdrop-blur-md rounded-full text-xs font-bold uppercase tracking-wider text-amber-300 border border-amber-400/30 flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px]">military_tech</span>
                Weekly Mock Test
              </span>

              {isLive && (
                <span className="px-3 py-1 bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 animate-pulse">
                  <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                  LIVE NOW
                </span>
              )}

              {isUpcoming && (
                <span className="px-3 py-1 bg-blue-500/20 text-blue-300 border border-blue-500/40 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px]">schedule</span>
                  UPCOMING
                </span>
              )}

              {isCompleted && !completed && (
                <span className="px-3 py-1 bg-gray-500/20 text-gray-300 border border-gray-500/40 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px]">event_busy</span>
                  TEST CLOSED
                </span>
              )}

              {completed && (
                <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px]">check_circle</span>
                  ATTEMPTED
                </span>
              )}
            </div>

            {/* Title & Description */}
            <h3 className="text-xl md:text-2xl font-extrabold text-white mb-2 leading-tight">
              {weekly_test.week_number ? `Week ${weekly_test.week_number}: ` : ''}
              {weekly_test.title || weekly_test.week_name}
            </h3>

            {weekly_test.description && (
              <p className="text-slate-300 text-sm mb-4 max-w-2xl">{weekly_test.description}</p>
            )}

            {/* Test Details Pill Bar */}
            <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-300 pt-2 border-t border-white/10">
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-amber-400 text-[18px]">category</span>
                <span>Topic: {weekly_test.topic}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-amber-400 text-[18px]">timer</span>
                <span>{weekly_test.duration || 15} Mins</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-amber-400 text-[18px]">quiz</span>
                <span>{question_count || weekly_test.total_questions || 10} Questions</span>
              </div>
              {weekly_test.start_time && (
                <div className="flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-amber-400 text-[18px]">calendar_today</span>
                  <span>
                    {formatDate(weekly_test.start_time)} - {formatDate(weekly_test.end_time)}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Action Column */}
          <div className="shrink-0 w-full md:w-auto flex flex-col items-stretch md:items-end gap-3 pt-4 md:pt-0 border-t md:border-t-0 border-white/10">
            {completed ? (
              <div className="flex flex-col items-stretch md:items-end gap-2">
                <div className="flex items-center gap-2 bg-emerald-500/20 border border-emerald-500/40 px-4 py-2 rounded-xl">
                  <span className="material-symbols-outlined text-emerald-400">check_circle</span>
                  <div className="text-left md:text-right">
                    <div className="text-xs text-white font-bold">Test Submitted Successfully</div>
                    {pass_status && (
                      <div className="text-[11px] font-bold">
                        Status: <span className={pass_status === 'PASS' ? 'text-emerald-400' : 'text-red-400'}>{pass_status}</span>
                      </div>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => navigate('/student/previous-tests')}
                  className="px-6 py-2.5 bg-white/10 hover:bg-white/20 border border-white/30 text-white font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-2"
                >
                  <span className="material-symbols-outlined text-[16px]">history</span>
                  View Test History
                </button>
              </div>
            ) : isLive ? (
              isStudent ? (
                <button
                  onClick={() =>
                    navigate(
                      `/student/exam?weekly_test_id=${weekly_test.id}&topic=${encodeURIComponent(weekly_test.topic)}&category=${encodeURIComponent(weekly_test.topic)}&duration=${weekly_test.duration}`
                    )
                  }
                  className="px-8 py-3.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-extrabold text-sm rounded-xl shadow-lg shadow-emerald-500/25 transition-all transform hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2"
                >
                  <span className="material-symbols-outlined">play_circle</span>
                  Start Live Weekly Test
                </button>
              ) : (
                <button
                  onClick={() => navigate('/student/login')}
                  className="px-8 py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
                >
                  <span className="material-symbols-outlined">login</span>
                  Login to Attempt Test
                </button>
              )
            ) : isUpcoming ? (
              <div className="px-6 py-3 bg-blue-500/20 border border-blue-500/40 text-blue-200 text-xs font-bold rounded-xl text-center">
                <span className="material-symbols-outlined text-[18px] align-middle me-1">lock_clock</span>
                Starts {formatDate(weekly_test.start_time)}
              </div>
            ) : (
              <div className="px-6 py-3 bg-gray-500/20 border border-gray-500/40 text-gray-300 text-xs font-bold rounded-xl text-center">
                <span className="material-symbols-outlined text-[18px] align-middle me-1">event_busy</span>
                Test Closed
              </div>
            )}

            <p className="text-[11px] text-slate-400 text-center md:text-right font-medium">
              Single Attempt Only &bull; Instant Results
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default WeeklyTestCard;
