import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  getWeeklyTests,
  publishWeeklyTest,
  updateWeeklyTest,
  deleteWeeklyTest,
} from '../../services/adminService';
import { getCategories } from '../../services/examService';

const WeeklyTestManagement = () => {
  const [tests, setTests] = useState([]);
  const [categories, setCategories] = useState([]);
  const navigate = useNavigate();

  // Form State
  const [editingId, setEditingId] = useState(null);
  const [weekNumber, setWeekNumber] = useState(1);
  const [title, setTitle] = useState('');
  const [selectedTopic, setSelectedTopic] = useState('');
  const [description, setDescription] = useState('');
  const [totalQuestions, setTotalQuestions] = useState(10);
  const [duration, setDuration] = useState(15);

  // Helper for datetime-local input string
  const formatForDatetimeInput = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return '';
    const pad = (n) => (n < 10 ? '0' + n : n);
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

  const defaultStart = formatForDatetimeInput(new Date());
  const defaultEnd = formatForDatetimeInput(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000));

  const [startTime, setStartTime] = useState(defaultStart);
  const [endTime, setEndTime] = useState(defaultEnd);

  const [loading, setLoading] = useState(false);
  const [listLoading, setListLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const fetchWeeklyTests = async () => {
    try {
      setListLoading(true);
      const data = await getWeeklyTests();
      setTests(data || []);
      if (data && data.length > 0) {
        const maxWeek = Math.max(...data.map((t) => t.week_number || 0), 0);
        setWeekNumber(maxWeek + 1);
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Failed to load weekly tests.');
    } finally {
      setListLoading(false);
    }
  };

  const fetchCategoriesList = async () => {
    try {
      const data = await getCategories();
      setCategories(data || []);
      if (data && data.length > 0) {
        setSelectedTopic(data[0]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchWeeklyTests();
    fetchCategoriesList();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setDescription('');
    setTotalQuestions(10);
    setDuration(15);
    setStartTime(formatForDatetimeInput(new Date()));
    setEndTime(formatForDatetimeInput(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)));
    const maxWeek = Math.max(...tests.map((t) => t.week_number || 0), 0);
    setWeekNumber(maxWeek + 1);
  };

  const handleEditClick = (test) => {
    setEditingId(test.id);
    setWeekNumber(test.week_number || 1);
    setTitle(test.title || test.week_name || '');
    setSelectedTopic(test.topic || '');
    setDescription(test.description || '');
    setTotalQuestions(test.total_questions || 10);
    setDuration(test.duration || 15);
    setStartTime(formatForDatetimeInput(test.start_time));
    setEndTime(formatForDatetimeInput(test.end_time));
    setSuccessMsg('');
    setErrorMsg('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteClick = async (testId, testTitle) => {
    if (!window.confirm(`Are you sure you want to delete "${testTitle}"?`)) return;
    try {
      setLoading(true);
      setErrorMsg('');
      setSuccessMsg('');
      await deleteWeeklyTest(testId);
      setSuccessMsg(`Successfully deleted assessment.`);
      fetchWeeklyTests();
    } catch (err) {
      console.error(err);
      setErrorMsg(err.response?.data || 'Failed to delete test.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedTopic || !duration || !startTime || !endTime) {
      setErrorMsg('Please fill in all required fields (Topic, Duration, Start & End times).');
      return;
    }

    try {
      setLoading(true);
      setErrorMsg('');
      setSuccessMsg('');

      const payload = {
        week_number: parseInt(weekNumber, 10),
        title: title || `Week ${weekNumber} Assessment`,
        week_name: `Week ${weekNumber}: ${title || selectedTopic}`,
        topic: selectedTopic,
        description: description,
        total_questions: parseInt(totalQuestions, 10),
        duration: parseInt(duration, 10),
        start_time: startTime,
        end_time: endTime,
      };

      if (editingId) {
        await updateWeeklyTest(editingId, payload);
        setSuccessMsg(`Successfully updated assessment "${payload.title}"!`);
      } else {
        await publishWeeklyTest(payload);
        setSuccessMsg(`Successfully created Week ${weekNumber} assessment!`);
      }

      resetForm();
      fetchWeeklyTests();
    } catch (err) {
      console.error(err);
      setErrorMsg(err.response?.data || 'Failed to save weekly test.');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Live':
        return (
          <span className="badge bg-success bg-opacity-10 text-success border border-success-subtle rounded-pill px-3 py-1 fw-bold small">
            <i className="bi bi-broadcast me-1"></i> Live
          </span>
        );
      case 'Upcoming':
        return (
          <span className="badge bg-primary bg-opacity-10 text-primary border border-primary-subtle rounded-pill px-3 py-1 fw-bold small">
            <i className="bi bi-clock-history me-1"></i> Upcoming
          </span>
        );
      case 'Completed':
      default:
        return (
          <span className="badge bg-secondary bg-opacity-10 text-secondary border border-secondary-subtle rounded-pill px-3 py-1 fw-bold small">
            <i className="bi bi-check-all me-1"></i> Completed
          </span>
        );
    }
  };

  return (
    <div className="container py-5 my-md-4 animate-fade-in">
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-extrabold text-dark mb-1">Weekly Assessment Management</h2>
          <p className="text-secondary small mb-0">
            Create, schedule, edit, and manage test details for time-restricted weekly mock evaluations.
          </p>
        </div>
        <button
          onClick={() => navigate('/admin/weekly/upload')}
          className="btn btn-outline-primary rounded-pill px-4 fw-bold shadow-sm d-flex align-items-center gap-2"
        >
          <i className="bi bi-upload"></i>
          Go to Question Upload
        </button>
      </div>

      {successMsg && (
        <div className="alert alert-success alert-dismissible fade show rounded-3 small border-0 mb-4" role="alert">
          <i className="bi bi-check-circle-fill me-2"></i> {successMsg}
          <button type="button" className="btn-close" onClick={() => setSuccessMsg('')}></button>
        </div>
      )}

      {errorMsg && (
        <div className="alert alert-danger alert-dismissible fade show rounded-3 small border-0 mb-4" role="alert">
          <i className="bi bi-exclamation-triangle-fill me-2"></i> {errorMsg}
          <button type="button" className="btn-close" onClick={() => setErrorMsg('')}></button>
        </div>
      )}

      <div className="row g-4">
        {/* Left Column: Create/Edit Test Details Form ONLY */}
        <div className="col-lg-5">
          <div className="card border-0 shadow-sm rounded-4 p-4">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-bold text-dark mb-0">
                {editingId ? 'Edit Assessment Details' : 'Create Assessment Details'}
              </h5>
              {editingId && (
                <button onClick={resetForm} className="btn btn-sm btn-outline-secondary rounded-pill px-3">
                  Cancel Edit
                </button>
              )}
            </div>

            <form onSubmit={handleSubmit}>
              <div className="row g-3">
                <div className="col-md-4">
                  <label className="form-label text-secondary small fw-bold">Week Number</label>
                  <input
                    type="number"
                    min="1"
                    className="form-control rounded-3"
                    value={weekNumber}
                    onChange={(e) => setWeekNumber(e.target.value)}
                    required
                  />
                </div>

                <div className="col-md-8">
                  <label className="form-label text-secondary small fw-bold">Test Title</label>
                  <input
                    type="text"
                    className="form-control rounded-3"
                    placeholder="e.g. Speed Math & Simplification"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                  />
                </div>

                <div className="col-md-12">
                  <label className="form-label text-secondary small fw-bold">Select Topic</label>
                  <select
                    className="form-select rounded-3"
                    value={selectedTopic}
                    onChange={(e) => setSelectedTopic(e.target.value)}
                    required
                  >
                    <option value="" disabled>Select category / topic...</option>
                    {categories.map((cat, index) => (
                      <option key={index} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div className="col-md-12">
                  <label className="form-label text-secondary small fw-bold">Description</label>
                  <textarea
                    className="form-control rounded-3"
                    rows="2"
                    placeholder="Enter test instructions or description..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  ></textarea>
                </div>

                <div className="col-md-6">
                  <label className="form-label text-secondary small fw-bold">Total Questions</label>
                  <input
                    type="number"
                    min="1"
                    className="form-control rounded-3"
                    value={totalQuestions}
                    onChange={(e) => setTotalQuestions(e.target.value)}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label text-secondary small fw-bold">Duration (Mins)</label>
                  <input
                    type="number"
                    min="1"
                    max="180"
                    className="form-control rounded-3"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label text-secondary small fw-bold">Start Date &amp; Time</label>
                  <input
                    type="datetime-local"
                    className="form-control rounded-3"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label text-secondary small fw-bold">End Date &amp; Time</label>
                  <input
                    type="datetime-local"
                    className="form-control rounded-3"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary w-100 py-2.5 rounded-pill fw-bold mt-4"
                style={{ backgroundColor: '#2f3b96', borderColor: '#2f3b96' }}
              >
                {loading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                    Saving...
                  </>
                ) : editingId ? (
                  'Update Assessment'
                ) : (
                  'Save Assessment'
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: Weekly Tests Overview Table */}
        <div className="col-lg-7">
          <div className="card border-0 shadow-sm rounded-4 p-4 h-100">
            <h5 className="fw-bold text-dark mb-3">Weekly Assessments Overview</h5>

            {listLoading ? (
              <div className="d-flex justify-content-center py-5">
                <div className="spinner-border" style={{ color: '#2f3b96' }} role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>
              </div>
            ) : tests.length === 0 ? (
              <div className="text-center py-5">
                <i className="bi bi-journal-x fs-1 text-muted mb-2 d-block"></i>
                <span className="text-secondary small fw-semibold">No weekly tests created yet.</span>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table align-middle table-hover">
                  <thead className="table-light">
                    <tr>
                      <th className="border-0 small fw-bold text-secondary">Week &amp; Title</th>
                      <th className="border-0 small fw-bold text-secondary">Topic</th>
                      <th className="border-0 small fw-bold text-secondary">Questions / Duration</th>
                      <th className="border-0 small fw-bold text-secondary">Status</th>
                      <th className="border-0 small fw-bold text-secondary text-end">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tests.map((test) => (
                      <tr key={test.id}>
                        <td>
                          <div className="fw-bold text-dark small">
                            Week {test.week_number || '1'}: {test.title || test.week_name}
                          </div>
                          {test.description && (
                            <div className="text-muted fs-7 text-truncate max-w-xs">{test.description}</div>
                          )}
                          <div className="fs-8 text-secondary mt-1">
                            <i className="bi bi-calendar-event me-1"></i>
                            {test.start_time ? new Date(test.start_time).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }) : 'N/A'}
                            {' - '}
                            {test.end_time ? new Date(test.end_time).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }) : 'N/A'}
                          </div>
                        </td>
                        <td className="text-muted small fw-semibold">{test.topic}</td>
                        <td>
                          <span className="badge bg-light text-dark border rounded-pill px-2.5 py-1 small me-1">
                            {test.total_questions || 0} Qs
                          </span>
                          <span className="badge bg-light text-dark border rounded-pill px-2.5 py-1 small">
                            {test.duration} mins
                          </span>
                        </td>
                        <td>{getStatusBadge(test.status)}</td>
                        <td className="text-end">
                          <div className="btn-group btn-group-sm">
                            <button
                              onClick={() => handleEditClick(test)}
                              className="btn btn-outline-primary rounded-circle me-1"
                              title="Edit Test Details"
                            >
                              <i className="bi bi-pencil"></i>
                            </button>
                            <button
                              onClick={() => navigate(`/admin/weekly/upload?weekly_test_id=${test.id}`)}
                              className="btn btn-outline-success rounded-circle me-1"
                              title="Upload Questions for this Test"
                            >
                              <i className="bi bi-upload"></i>
                            </button>
                            <button
                              onClick={() => handleDeleteClick(test.id, test.title || test.week_name)}
                              className="btn btn-outline-danger rounded-circle"
                              title="Delete Test"
                            >
                              <i className="bi bi-trash"></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default WeeklyTestManagement;


