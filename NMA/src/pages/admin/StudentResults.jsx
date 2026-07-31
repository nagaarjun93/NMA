import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { getResults, getNotAttemptedStudents, getWeeklyTests, toggleResultMarked } from '../../services/adminService';

const StudentResults = () => {
  const [activeTab, setActiveTab] = useState('ATTEMPTED'); // 'ATTEMPTED' | 'NOT_ATTENDED'
  const [results, setResults] = useState([]);
  const [notAttemptedStudents, setNotAttemptedStudents] = useState([]);
  const [weeklyTests, setWeeklyTests] = useState([]);
  const [activeWeeklyTest, setActiveWeeklyTest] = useState(null);

  const [loading, setLoading] = useState(true);
  const [loadingNotAttempted, setLoadingNotAttempted] = useState(false);
  const [error, setError] = useState('');

  // Filters for Attempted Results
  const [weekFilter, setWeekFilter] = useState('ACTIVE'); // 'ACTIVE' | 'ALL' | specific weeklyTestId
  const [searchText, setSearchText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [markFilter, setMarkFilter] = useState('ALL'); // 'ALL' | 'MARKED' | 'UNMARKED'
  const [categories, setCategories] = useState([]);
  const [markingId, setMarkingId] = useState(null);

  // Search filter for Not Attempted Students
  const [notAttemptedSearch, setNotAttemptedSearch] = useState('');

  const navigate = useNavigate();

  useEffect(() => {
    const initData = async () => {
      try {
        setLoading(true);
        setError('');

        // 1. Fetch Weekly Tests to determine current active week
        const wTests = await getWeeklyTests();
        setWeeklyTests(wTests || []);
        const active = wTests.find((w) => w.active);
        setActiveWeeklyTest(active || null);

        // 2. Fetch all student exam results
        const resultsData = await getResults();
        setResults(resultsData || []);
        const uniqCats = [...new Set((resultsData || []).map((r) => r.category).filter(Boolean))];
        setCategories(uniqCats);

        // 3. Fetch students who haven't attempted the active test
        setLoadingNotAttempted(true);
        const notAttendedData = await getNotAttemptedStudents(active?.id || null);
        setNotAttemptedStudents(notAttendedData || []);
      } catch (err) {
        console.error(err);
        setError(err.response?.data?.message || 'Failed to load results dashboard data.');
      } finally {
        setLoading(false);
        setLoadingNotAttempted(false);
      }
    };
    initData();
  }, []);

  // Re-fetch Not Attempted list if user changes week filter to a specific past test
  useEffect(() => {
    const fetchNotAttemptedForWeek = async () => {
      try {
        setLoadingNotAttempted(true);
        const targetId = weekFilter === 'ALL' || weekFilter === 'ACTIVE' 
          ? (activeWeeklyTest?.id || null) 
          : Number(weekFilter);
        const data = await getNotAttemptedStudents(targetId);
        setNotAttemptedStudents(data || []);
      } catch (err) {
        console.error('Failed to update not attempted students list:', err);
      } finally {
        setLoadingNotAttempted(false);
      }
    };
    fetchNotAttemptedForWeek();
  }, [weekFilter, activeWeeklyTest]);

  const handleToggleMark = async (id, currentMarked) => {
    try {
      setMarkingId(id);
      const updatedState = !currentMarked;
      setResults((prev) =>
        prev.map((r) => (r.id === id ? { ...r, marked: updatedState } : r))
      );
      await toggleResultMarked(id, updatedState);
    } catch (err) {
      console.error('Failed to toggle mark status:', err);
      setResults((prev) =>
        prev.map((r) => (r.id === id ? { ...r, marked: currentMarked } : r))
      );
    } finally {
      setMarkingId(null);
    }
  };

  // Filtered Attempted Results
  const filteredResults = results.filter((r) => {
    // 1. Text match (name or email)
    const textMatch =
      !searchText ||
      r.student?.name?.toLowerCase().includes(searchText.toLowerCase()) ||
      r.student?.email?.toLowerCase().includes(searchText.toLowerCase());

    // 2. Category match
    const catMatch = !selectedCategory || r.category === selectedCategory;

    // 3. Mark status match
    const markMatch =
      markFilter === 'ALL' ||
      (markFilter === 'MARKED' && r.marked) ||
      (markFilter === 'UNMARKED' && !r.marked);

    // 4. Week filter match
    let weekMatch = true;
    if (weekFilter === 'ACTIVE') {
      if (activeWeeklyTest) {
        weekMatch =
          r.weeklyTestId === activeWeeklyTest.id ||
          (r.category && (
            r.category.equalsIgnoreCase?.(activeWeeklyTest.topic) ||
            r.category.equalsIgnoreCase?.(activeWeeklyTest.weekName) ||
            r.category.toLowerCase() === (activeWeeklyTest.topic || '').toLowerCase() ||
            r.category.toLowerCase() === (activeWeeklyTest.weekName || '').toLowerCase()
          ));
      }
    } else if (weekFilter !== 'ALL') {
      const targetId = Number(weekFilter);
      const targetTest = weeklyTests.find((w) => w.id === targetId);
      if (targetTest) {
        weekMatch =
          r.weeklyTestId === targetId ||
          (r.category && (
            r.category.toLowerCase() === (targetTest.topic || '').toLowerCase() ||
            r.category.toLowerCase() === (targetTest.weekName || '').toLowerCase()
          ));
      } else {
        weekMatch = r.weeklyTestId === targetId;
      }
    }

    return textMatch && catMatch && markMatch && weekMatch;
  });

  // Filtered Not Attempted Students
  const filteredNotAttempted = notAttemptedStudents.filter((s) => {
    if (!notAttemptedSearch) return true;
    const term = notAttemptedSearch.toLowerCase();
    return (
      s.name?.toLowerCase().includes(term) ||
      s.email?.toLowerCase().includes(term) ||
      s.phone?.toLowerCase().includes(term)
    );
  });

  // Export CSV for Attempted Results
  const handleExportResultsCSV = () => {
    if (!filteredResults || filteredResults.length === 0) return;

    const headers = ['#', 'Student Name', 'Student Email', 'Category', 'Score', 'Total', 'Percentage (%)', 'Marked Status', 'Submitted At'];
    const rows = filteredResults.map((r, idx) => {
      const name = `"${(r.student?.name || 'Unknown').replace(/"/g, '""')}"`;
      const email = `"${(r.student?.email || '').replace(/"/g, '""')}"`;
      const category = `"${(r.category || '').replace(/"/g, '""')}"`;
      const score = r.score;
      const total = r.total;
      const pct = total > 0 ? ((score / total) * 100).toFixed(1) : 0;
      const status = r.marked ? 'Marked' : 'Unmarked';
      const submittedAt = r.submittedAt ? `"${new Date(r.submittedAt).toLocaleString().replace(/"/g, '""')}"` : '"N/A"';
      return [idx + 1, name, email, category, score, total, pct, status, submittedAt].join(',');
    });

    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `student_results_${weekFilter}_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Export CSV for Not Attempted Students
  const handleExportNotAttemptedCSV = () => {
    if (!filteredNotAttempted || filteredNotAttempted.length === 0) return;

    const headers = ['#', 'Student Name', 'Student Email', 'Phone', 'Course Name', 'Trainer Name', 'Test Title / Category', 'Status'];
    const rows = filteredNotAttempted.map((s, idx) => {
      const name = `"${(s.name || 'Unknown').replace(/"/g, '""')}"`;
      const email = `"${(s.email || '').replace(/"/g, '""')}"`;
      const phone = `"${(s.phone || 'N/A').replace(/"/g, '""')}"`;
      const course = `"${(s.courseName || 'N/A').replace(/"/g, '""')}"`;
      const trainer = `"${(s.trainerName || 'N/A').replace(/"/g, '""')}"`;
      const testTitle = `"${(s.activeTestTitle || activeWeeklyTest?.weekName || 'Current Test').replace(/"/g, '""')}"`;
      const status = 'Not Attempted';
      return [idx + 1, name, email, phone, course, trainer, testTitle, status].join(',');
    });

    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `not_attempted_students_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getScoreColor = (score, total) => {
    const pct = (score / total) * 100;
    if (pct >= 80) return 'text-success';
    if (pct >= 50) return 'text-warning';
    return 'text-danger';
  };

  return (
    <div className="container py-5 my-md-2">
      {/* Header */}
      <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between mb-4 gap-3 animate-fade-in">
        <div>
          <h3 className="fw-bold text-dark mb-1">
            <i className="bi bi-clipboard-data me-2"></i>Student Results Dashboard
          </h3>
          <p className="text-secondary small mb-0">
            {activeWeeklyTest ? (
              <span>
                Current Active Test: <strong className="text-primary">{activeWeeklyTest.weekName} ({activeWeeklyTest.topic})</strong>
              </span>
            ) : (
              'View student exam attempts, active week scores, and non-attendees list'
            )}
          </p>
        </div>
        <div className="d-flex gap-2 flex-wrap">
          {activeTab === 'ATTEMPTED' ? (
            <button
              onClick={handleExportResultsCSV}
              disabled={filteredResults.length === 0}
              className="btn btn-outline-success rounded-pill px-3 btn-sm shadow-sm"
            >
              <i className="bi bi-download me-1"></i> Export Visible Results CSV ({filteredResults.length})
            </button>
          ) : (
            <button
              onClick={handleExportNotAttemptedCSV}
              disabled={filteredNotAttempted.length === 0}
              className="btn btn-outline-success rounded-pill px-3 btn-sm shadow-sm"
            >
              <i className="bi bi-download me-1"></i> Export Non-Attendees CSV ({filteredNotAttempted.length})
            </button>
          )}
          <button onClick={() => navigate('/admin/dashboard')} className="btn btn-outline-secondary rounded-pill px-3 btn-sm">
            <i className="bi bi-arrow-left-short me-1"></i> Back to Dashboard
          </button>
        </div>
      </div>

      {/* Main Tabs Navigation */}
      <div className="card border-0 shadow-sm rounded-4 mb-4 animate-fade-in">
        <div className="card-body p-2">
          <ul className="nav nav-pills nav-fill gap-2">
            <li className="nav-item">
              <button
                className={`nav-link rounded-pill py-2.5 fw-semibold d-flex align-items-center justify-content-center gap-2 ${
                  activeTab === 'ATTEMPTED' ? 'active bg-primary text-white shadow-sm' : 'text-secondary'
                }`}
                onClick={() => setActiveTab('ATTEMPTED')}
              >
                <i className="bi bi-check-circle-fill"></i>
                <span>Attempted Results</span>
                <span className={`badge rounded-pill ${activeTab === 'ATTEMPTED' ? 'bg-white text-primary' : 'bg-secondary text-white'}`}>
                  {filteredResults.length}
                </span>
              </button>
            </li>
            <li className="nav-item">
              <button
                className={`nav-link rounded-pill py-2.5 fw-semibold d-flex align-items-center justify-content-center gap-2 ${
                  activeTab === 'NOT_ATTENDED' ? 'active bg-danger text-white shadow-sm' : 'text-secondary'
                }`}
                onClick={() => setActiveTab('NOT_ATTENDED')}
              >
                <i className="bi bi-exclamation-triangle-fill"></i>
                <span>Not Test Attend</span>
                <span className={`badge rounded-pill ${activeTab === 'NOT_ATTENDED' ? 'bg-white text-danger' : 'bg-danger text-white'}`}>
                  {filteredNotAttempted.length}
                </span>
              </button>
            </li>
          </ul>
        </div>
      </div>

      {/* TAB 1: ATTEMPTED RESULTS */}
      {activeTab === 'ATTEMPTED' && (
        <>
          {/* Filter Bar */}
          <div className="card border-0 shadow-sm rounded-4 mb-4 animate-fade-in">
            <div className="card-body p-3">
              <div className="row g-3">
                {/* 1. Week Filter (Requirement 1: Default Active Week) */}
                <div className="col-md-3">
                  <label className="form-label text-muted small fw-semibold mb-1">Week Scope</label>
                  <div className="input-group">
                    <span className="input-group-text bg-light border-0"><i className="bi bi-calendar-week text-primary"></i></span>
                    <select
                      className="form-select bg-light border-0 text-dark fw-semibold"
                      value={weekFilter}
                      onChange={(e) => setWeekFilter(e.target.value)}
                    >
                      <option value="ACTIVE">
                        📅 Current Active Week {activeWeeklyTest ? `(${activeWeeklyTest.weekName})` : ''}
                      </option>
                      <option value="ALL">🌐 All Weeks (Historical)</option>
                      {weeklyTests.map((w) => (
                        <option key={w.id} value={w.id}>
                          {w.active ? '⭐ ' : ''}{w.weekName} - {w.topic} ({w.active ? 'Active' : 'Archived'})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* 2. Text Search */}
                <div className="col-md-3">
                  <label className="form-label text-muted small fw-semibold mb-1">Search Student</label>
                  <div className="input-group">
                    <span className="input-group-text bg-light border-0"><i className="bi bi-search text-muted"></i></span>
                    <input
                      type="text"
                      className="form-control bg-light border-0"
                      placeholder="Name or email..."
                      value={searchText}
                      onChange={(e) => setSearchText(e.target.value)}
                    />
                  </div>
                </div>

                {/* 3. Category Filter */}
                <div className="col-md-3">
                  <label className="form-label text-muted small fw-semibold mb-1">Category</label>
                  <div className="input-group">
                    <span className="input-group-text bg-light border-0"><i className="bi bi-funnel text-muted"></i></span>
                    <select
                      className="form-select bg-light border-0 text-muted"
                      value={selectedCategory}
                      onChange={(e) => setSelectedCategory(e.target.value)}
                    >
                      <option value="">All Categories</option>
                      {categories.map((cat, idx) => (
                        <option key={idx} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* 4. Mark Status Filter */}
                <div className="col-md-3">
                  <label className="form-label text-muted small fw-semibold mb-1">Mark Status</label>
                  <div className="input-group">
                    <span className="input-group-text bg-light border-0"><i className="bi bi-star text-muted"></i></span>
                    <select
                      className="form-select bg-light border-0 text-muted"
                      value={markFilter}
                      onChange={(e) => setMarkFilter(e.target.value)}
                    >
                      <option value="ALL">All Mark Statuses</option>
                      <option value="MARKED">⭐ Marked Only</option>
                      <option value="UNMARKED">☆ Unmarked Only</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {loading && (
            <div className="d-flex flex-column align-items-center py-5 animate-fade-in">
              <div className="spinner-border mb-3" role="status" style={{ width: '3rem', height: '3rem', color: '#2f3b96' }}>
                <span className="visually-hidden">Loading...</span>
              </div>
              <span className="text-secondary small">Loading student results...</span>
            </div>
          )}

          {error && (
            <div className="alert alert-danger py-4 shadow-sm border-0 rounded-4 text-center animate-fade-in" role="alert">
              <i className="bi bi-exclamation-octagon fs-1 text-danger mb-3 d-block"></i>
              <h5 className="fw-bold text-dark mb-1">Error</h5>
              <p className="mb-0 text-muted small">{error}</p>
            </div>
          )}

          {!loading && !error && filteredResults.length === 0 && (
            <div className="text-center py-5 bg-white shadow-sm rounded-4 animate-fade-in">
              <i className="bi bi-inbox fs-1 text-muted mb-3 d-block"></i>
              <h5 className="text-dark fw-bold">No Attempted Results Found</h5>
              <p className="text-secondary small mb-3">
                {weekFilter === 'ACTIVE'
                  ? 'No students have submitted attempts for the current active week yet.'
                  : 'No student exam results match your applied filters.'}
              </p>
              {weekFilter === 'ACTIVE' && (
                <button onClick={() => setWeekFilter('ALL')} className="btn btn-outline-primary btn-sm rounded-pill">
                  View All Historical Weeks
                </button>
              )}
            </div>
          )}

          {!loading && !error && filteredResults.length > 0 && (
            <div className="card border-0 shadow-sm rounded-4 overflow-hidden animate-fade-in">
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-light">
                    <tr className="border-bottom text-uppercase fs-8 text-secondary">
                      <th className="py-3 px-3 text-center" style={{ width: '50px' }}>#</th>
                      <th className="py-3 px-2 text-center" style={{ width: '60px' }}>Mark</th>
                      <th className="py-3 px-4">Student</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4 text-center">Score</th>
                      <th className="py-3 px-4">Submitted At</th>
                      <th className="py-3 px-4 text-end">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredResults.map((r, idx) => (
                      <tr key={r.id} className={r.marked ? 'table-warning bg-opacity-10' : ''}>
                        <td className="py-3 px-3 text-center text-muted small">{idx + 1}</td>
                        <td className="py-3 px-2 text-center">
                          <button
                            type="button"
                            className={`btn btn-sm rounded-circle p-1 border-0 ${
                              r.marked ? 'btn-warning text-dark' : 'btn-outline-secondary text-muted'
                            }`}
                            title={r.marked ? 'Click to unmark result' : 'Click to mark result'}
                            onClick={() => handleToggleMark(r.id, r.marked)}
                            disabled={markingId === r.id}
                            style={{ width: '32px', height: '32px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
                          >
                            <i className={`bi ${r.marked ? 'bi-star-fill' : 'bi-star'} fs-6`}></i>
                          </button>
                        </td>
                        <td className="py-3 px-4">
                          <div className="d-flex align-items-center">
                            <div
                              className="rounded-circle text-white d-flex align-items-center justify-content-center fw-bold me-3"
                              style={{ width: '36px', height: '36px', backgroundColor: '#2f3b96', flexShrink: 0 }}
                            >
                              {(r.student?.name || 'S').charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <span className="fw-semibold text-dark d-block">
                                {r.student?.name || 'Unknown'}
                                {r.marked && (
                                  <span className="badge bg-warning text-dark ms-2 fw-semibold fs-9">Marked</span>
                                )}
                              </span>
                              <span className="text-muted small">{r.student?.email || ''}</span>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span className="badge bg-light text-secondary border px-3 py-1 rounded-pill fw-semibold">
                            {r.category}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span className={`fw-bold fs-6 ${getScoreColor(r.score, r.total)}`}>
                            {r.score}
                          </span>
                          <span className="text-muted small"> / {r.total}</span>
                          <div className="progress mt-1" style={{ height: '4px' }}>
                            <div
                              className={`progress-bar ${r.score / r.total >= 0.8 ? 'bg-success' : r.score / r.total >= 0.5 ? 'bg-warning' : 'bg-danger'}`}
                              style={{ width: `${(r.score / r.total) * 100}%` }}
                            ></div>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-muted small">
                          {r.submittedAt ? new Date(r.submittedAt).toLocaleString() : 'N/A'}
                        </td>
                        <td className="py-3 px-4 text-end">
                          <Link
                            to={`/admin/results/${r.id}`}
                            className="btn btn-outline-primary btn-sm rounded-pill px-3"
                          >
                            <i className="bi bi-eye me-1"></i> View Mistakes
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {/* TAB 2: NOT TEST ATTEND */}
      {activeTab === 'NOT_ATTENDED' && (
        <>
          <div className="card border-0 shadow-sm rounded-4 mb-4 animate-fade-in">
            <div className="card-body p-3">
              <div className="row align-items-center g-3">
                <div className="col-md-8">
                  <div className="input-group">
                    <span className="input-group-text bg-light border-0"><i className="bi bi-search text-muted"></i></span>
                    <input
                      type="text"
                      className="form-control bg-light border-0"
                      placeholder="Search non-attendees by name, email, or phone..."
                      value={notAttemptedSearch}
                      onChange={(e) => setNotAttemptedSearch(e.target.value)}
                    />
                  </div>
                </div>
                <div className="col-md-4 text-md-end">
                  <span className="text-muted small">
                    Showing students pending attempt for active test: <strong className="text-dark">{activeWeeklyTest?.weekName || 'Current Active Week'}</strong>
                  </span>
                </div>
              </div>
            </div>
          </div>

          {loadingNotAttempted && (
            <div className="d-flex flex-column align-items-center py-5 animate-fade-in">
              <div className="spinner-border mb-3" role="status" style={{ width: '3rem', height: '3rem', color: '#dc3545' }}>
                <span className="visually-hidden">Loading...</span>
              </div>
              <span className="text-secondary small">Checking student attempt logs...</span>
            </div>
          )}

          {!loadingNotAttempted && filteredNotAttempted.length === 0 && (
            <div className="text-center py-5 bg-white shadow-sm rounded-4 animate-fade-in">
              <i className="bi bi-check-circle-fill fs-1 text-success mb-3 d-block"></i>
              <h5 className="text-dark fw-bold">All Students Have Attempted!</h5>
              <p className="text-secondary small">Every registered student has successfully completed this weekly test.</p>
            </div>
          )}

          {!loadingNotAttempted && filteredNotAttempted.length > 0 && (
            <div className="card border-0 shadow-sm rounded-4 overflow-hidden animate-fade-in">
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-light">
                    <tr className="border-bottom text-uppercase fs-8 text-secondary">
                      <th className="py-3 px-3 text-center" style={{ width: '50px' }}>#</th>
                      <th className="py-3 px-4">Student</th>
                      <th className="py-3 px-4">Phone</th>
                      <th className="py-3 px-4">Course / Trainer</th>
                      <th className="py-3 px-4 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredNotAttempted.map((s, idx) => (
                      <tr key={s.id}>
                        <td className="py-3 px-3 text-center text-muted small">{idx + 1}</td>
                        <td className="py-3 px-4">
                          <div className="d-flex align-items-center">
                            <div
                              className="rounded-circle text-white d-flex align-items-center justify-content-center fw-bold me-3"
                              style={{ width: '36px', height: '36px', backgroundColor: '#dc3545', flexShrink: 0 }}
                            >
                              {(s.name || 'S').charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <span className="fw-semibold text-dark d-block">{s.name || 'Unknown'}</span>
                              <span className="text-muted small">{s.email || ''}</span>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-muted small">{s.phone || 'N/A'}</td>
                        <td className="py-3 px-4">
                          <span className="badge bg-light text-dark border px-3 py-1 rounded-pill fw-semibold">
                            {s.courseName || 'N/A'}{s.trainerName ? ` (${s.trainerName})` : ''}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span className="badge bg-danger text-white px-3 py-1.5 rounded-pill fw-semibold small">
                            <i className="bi bi-clock-history me-1"></i> Pending Attempt
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default StudentResults;
