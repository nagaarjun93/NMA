import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  uploadMockCSV, 
  getMockQuestions, 
  updateMockQuestion, 
  deleteMockQuestion, 
  getMockSettings, 
  updateMockSettings 
} from '../../services/adminService';

const MockTestManagement = () => {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState('');
  const [error, setError] = useState('');

  // Questions & Settings
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Settings state
  const [passingMarks, setPassingMarks] = useState(35);
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsMsg, setSettingsMsg] = useState('');

  // Edit Modal State
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [editForm, setEditForm] = useState({
    question_text: '',
    option_a: '',
    option_b: '',
    option_c: '',
    option_d: '',
    correct_answer: 'A',
    category: 'Mock Test',
    topic: 'General Aptitude'
  });
  const [updating, setUpdating] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [qData, sData] = await Promise.all([
        getMockQuestions(),
        getMockSettings()
      ]);
      setQuestions(qData || []);
      if (sData) {
        setPassingMarks(sData.passing_marks || sData.passingMarks || 35);
        setDurationMinutes(sData.duration_minutes || sData.durationMinutes || 45);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to load Mock Test data.');
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      if (!selectedFile.name.toLowerCase().endsWith('.csv')) {
        setError('Invalid file format. Only CSV files (.csv) are allowed for Mock Test.');
        setFile(null);
        return;
      }
      setFile(selectedFile);
      setError('');
      setUploadMessage('');
    }
  };

  const handleUploadCsv = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Please select a valid CSV file to upload.');
      return;
    }

    setUploading(true);
    setError('');
    setUploadMessage('');

    try {
      const res = await uploadMockCSV(file);
      setUploadMessage(res.message || 'Mock Test Questions Uploaded Successfully.');
      setFile(null);
      // Reset input element
      document.getElementById('mockCsvInput').value = '';
      loadData();
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to upload Mock Test CSV file.');
    } finally {
      setUploading(false);
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSavingSettings(true);
    setSettingsMsg('');
    setError('');

    try {
      const res = await updateMockSettings({
        passing_marks: parseInt(passingMarks, 10),
        duration_minutes: parseInt(durationMinutes, 10)
      });
      setSettingsMsg('Mock Test Settings updated successfully!');
      setTimeout(() => setSettingsMsg(''), 3000);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to update Mock Test settings.');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this Mock Test question?')) return;
    try {
      await deleteMockQuestion(id);
      setQuestions(questions.filter(q => q.id !== id));
    } catch (err) {
      console.error(err);
      alert('Failed to delete question.');
    }
  };

  const openEditModal = (q) => {
    setEditingQuestion(q);
    setEditForm({
      question_text: q.question_text || q.questionText || '',
      option_a: q.option_a || q.optionA || '',
      option_b: q.option_b || q.optionB || '',
      option_c: q.option_c || q.optionC || '',
      option_d: q.option_d || q.optionD || '',
      correct_answer: q.correct_answer || q.correctAnswer || 'A',
      category: q.category || 'Mock Test',
      topic: q.topic || 'General Aptitude'
    });
  };

  const handleUpdateQuestion = async (e) => {
    e.preventDefault();
    if (!editingQuestion) return;

    setUpdating(true);
    try {
      const updated = await updateMockQuestion(editingQuestion.id, editForm);
      setQuestions(questions.map(q => q.id === editingQuestion.id ? updated : q));
      setEditingQuestion(null);
    } catch (err) {
      console.error(err);
      alert('Failed to update mock question.');
    } finally {
      setUpdating(false);
    }
  };

  const handleDownloadSampleCsv = () => {
    const sampleContent = `question_text,option_a,option_b,option_c,option_d,correct_answer,category,topic
"What is 35 + 45?","70","75","80","85","C","Mock Test","General Aptitude"
"Complete the series: 5, 10, 15, 20, ?","22","24","25","30","C","Mock Test","General Aptitude"
"Which gas is necessary for human respiration?","Carbon Dioxide","Oxygen","Nitrogen","Hydrogen","B","Mock Test","General Aptitude"`;

    const blob = new Blob([sampleContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'sample_mock_test.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredQuestions = questions.filter(q => {
    const qText = (q.question_text || q.questionText || '').toLowerCase();
    const searchLower = search.toLowerCase();
    return qText.includes(searchLower);
  });

  return (
    <div className="container py-5 my-md-2">
      <div className="d-flex align-items-center justify-content-between mb-4 flex-wrap gap-2 animate-fade-in">
        <div>
          <span className="badge bg-primary-subtle text-primary border rounded-pill px-3 py-1 fw-bold mb-2">
            Independent Module
          </span>
          <h3 className="fw-bold text-dark mb-1">Mock Test Management</h3>
          <p className="text-secondary small mb-0">Upload questions via CSV, configure passing marks &amp; test duration</p>
        </div>
        <div className="d-flex gap-2">
          <button onClick={handleDownloadSampleCsv} className="btn btn-outline-success rounded-pill px-3 btn-sm">
            <i className="bi bi-download me-1"></i> Sample CSV
          </button>
          <button onClick={() => navigate('/admin/dashboard')} className="btn btn-outline-secondary rounded-pill px-3 btn-sm">
            Dashboard
          </button>
        </div>
      </div>

      {/* SUCCESS / ERROR ALERTS */}
      {uploadMessage && (
        <div className="alert alert-success d-flex align-items-center small mb-4 py-3 shadow-sm rounded-4 animate-fade-in" role="alert">
          <i className="bi bi-check-circle-fill fs-5 text-success me-3"></i>
          <div className="fw-bold">{uploadMessage}</div>
        </div>
      )}

      {error && (
        <div className="alert alert-danger d-flex align-items-center small mb-4 py-3 shadow-sm rounded-4 animate-fade-in" role="alert">
          <i className="bi bi-exclamation-triangle-fill fs-5 text-danger me-3"></i>
          <div>{error}</div>
        </div>
      )}

      <div className="row g-4 mb-5 animate-fade-in">
        {/* CSV UPLOAD CARD */}
        <div className="col-lg-7">
          <div className="card border-0 shadow-sm rounded-4 p-4 p-md-5 h-100">
            <h5 className="fw-bold text-dark mb-2">
              <i className="bi bi-file-earmark-spreadsheet-fill text-success me-2"></i> CSV Question Upload
            </h5>
            <p className="text-secondary small mb-4">
              Upload Mock Test questions using CSV format. Questions will be validated before saving to database.
            </p>

            <form onSubmit={handleUploadCsv}>
              <div className="mb-4">
                <label htmlFor="mockCsvInput" className="form-label fw-semibold text-secondary small">
                  Select Mock Test CSV File <span className="text-danger">*</span>
                </label>
                <input
                  type="file"
                  className="form-control bg-light"
                  id="mockCsvInput"
                  accept=".csv"
                  onChange={handleFileChange}
                  disabled={uploading}
                  required
                />
                <div className="form-text text-muted small mt-2">
                  Format: <code>question_text, option_a, option_b, option_c, option_d, correct_answer</code>
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary px-5 py-3 rounded-pill fw-bold shadow-sm w-100"
                style={{ backgroundColor: '#2f3b96', borderColor: '#2f3b96' }}
                disabled={uploading || !file}
              >
                {uploading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                    Validating &amp; Uploading CSV...
                  </>
                ) : (
                  <>
                    <i className="bi bi-cloud-upload-fill me-2"></i> Upload Mock Test CSV
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* MOCK TEST SETTINGS CARD */}
        <div className="col-lg-5">
          <div className="card border-0 shadow-sm rounded-4 p-4 p-md-5 h-100 bg-light">
            <h5 className="fw-bold text-dark mb-2">
              <i className="bi bi-sliders text-primary me-2"></i> Mock Test Settings
            </h5>
            <p className="text-secondary small mb-4">
              Set passing criteria and duration for student attempts.
            </p>

            {settingsMsg && (
              <div className="alert alert-success small py-2 mb-3 rounded-3" role="alert">
                <i className="bi bi-check-circle-fill me-1"></i> {settingsMsg}
              </div>
            )}

            <form onSubmit={handleSaveSettings}>
              <div className="mb-3">
                <label className="form-label fw-bold text-dark small">
                  Passing Marks <span className="text-danger">*</span>
                </label>
                <input
                  type="number"
                  className="form-control bg-white"
                  value={passingMarks}
                  onChange={(e) => setPassingMarks(e.target.value)}
                  min="1"
                  required
                  disabled={savingSettings}
                />
                <div className="form-text text-muted fs-8">Minimum score required to PASS the Mock Test.</div>
              </div>

              <div className="mb-4">
                <label className="form-label fw-bold text-dark small">
                  Test Duration (Minutes) <span className="text-danger">*</span>
                </label>
                <input
                  type="number"
                  className="form-control bg-white"
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(e.target.value)}
                  min="1"
                  required
                  disabled={savingSettings}
                />
                <div className="form-text text-muted fs-8">Total time allowed for student attempt before auto-submit.</div>
              </div>

              <button
                type="submit"
                className="btn btn-dark px-4 py-2.5 rounded-pill fw-bold w-100 btn-sm"
                disabled={savingSettings}
              >
                {savingSettings ? 'Saving...' : 'Save Settings'}
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* UPLOADED QUESTIONS TABLE */}
      <div className="card border-0 shadow-sm rounded-4 p-4 p-md-5 bg-white animate-fade-in">
        <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between mb-4 gap-3">
          <div>
            <h4 className="fw-bold text-dark mb-1">Uploaded Mock Questions ({questions.length})</h4>
            <p className="text-secondary small mb-0">View, edit, or delete uploaded mock test questions</p>
          </div>
          <div className="w-100" style={{ maxWidth: '300px' }}>
            <input
              type="text"
              className="form-control bg-light rounded-pill px-3"
              placeholder="Search questions..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status"></div>
            <p className="text-secondary small mt-2">Loading mock questions...</p>
          </div>
        ) : filteredQuestions.length === 0 ? (
          <div className="text-center py-5 bg-light rounded-4">
            <i className="bi bi-inbox fs-1 text-muted"></i>
            <p className="text-secondary fw-semibold mb-1">No Mock Questions Found</p>
            <p className="text-muted small">Upload a CSV file above to add mock test questions.</p>
          </div>
        ) : (
          <div className="table-responsive border rounded-4">
            <table className="table align-middle table-hover mb-0">
              <thead className="table-light">
                <tr>
                  <th className="border-0 small fw-bold text-secondary">#</th>
                  <th className="border-0 small fw-bold text-secondary">Question Text</th>
                  <th className="border-0 small fw-bold text-secondary">Options (A - D)</th>
                  <th className="border-0 small fw-bold text-secondary text-center">Correct Answer</th>
                  <th className="border-0 small fw-bold text-secondary text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredQuestions.map((q, idx) => (
                  <tr key={q.id}>
                    <td className="fw-bold text-muted small">{idx + 1}</td>
                    <td className="fw-semibold text-dark small" style={{ maxWidth: '360px' }}>
                      {q.question_text || q.questionText}
                    </td>
                    <td>
                      <div className="fs-8 text-secondary grid grid-cols-2 gap-1" style={{ fontSize: '0.82rem' }}>
                        <div><strong>A:</strong> {q.option_a || q.optionA}</div>
                        <div><strong>B:</strong> {q.option_b || q.optionB}</div>
                        <div><strong>C:</strong> {q.option_c || q.optionC}</div>
                        <div><strong>D:</strong> {q.option_d || q.optionD}</div>
                      </div>
                    </td>
                    <td className="text-center">
                      <span className="badge bg-success text-white rounded-circle fw-bold" style={{ width: '30px', height: '30px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                        {q.correct_answer || q.correctAnswer || 'A'}
                      </span>
                    </td>
                    <td className="text-end">
                      <div className="btn-group">
                        <button
                          onClick={() => openEditModal(q)}
                          className="btn btn-outline-primary btn-sm rounded-circle me-1"
                          title="Edit Question"
                        >
                          <i className="bi bi-pencil"></i>
                        </button>
                        <button
                          onClick={() => handleDelete(q.id)}
                          className="btn btn-outline-danger btn-sm rounded-circle"
                          title="Delete Question"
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

      {/* EDIT MODAL */}
      {editingQuestion && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content border-0 shadow-lg rounded-4">
              <div className="modal-header border-0 pb-0">
                <h5 className="modal-title fw-bold text-dark">Edit Mock Question #{editingQuestion.id}</h5>
                <button type="button" className="btn-close" onClick={() => setEditingQuestion(null)}></button>
              </div>
              <form onSubmit={handleUpdateQuestion}>
                <div className="modal-body py-4">
                  <div className="mb-3">
                    <label className="form-label fw-bold small">Question Text</label>
                    <textarea
                      className="form-control"
                      rows="3"
                      value={editForm.question_text}
                      onChange={(e) => setEditForm({ ...editForm, question_text: e.target.value })}
                      required
                    ></textarea>
                  </div>

                  <div className="row g-3 mb-3">
                    <div className="col-md-6">
                      <label className="form-label fw-semibold small">Option A</label>
                      <input
                        type="text"
                        className="form-control"
                        value={editForm.option_a}
                        onChange={(e) => setEditForm({ ...editForm, option_a: e.target.value })}
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-semibold small">Option B</label>
                      <input
                        type="text"
                        className="form-control"
                        value={editForm.option_b}
                        onChange={(e) => setEditForm({ ...editForm, option_b: e.target.value })}
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-semibold small">Option C</label>
                      <input
                        type="text"
                        className="form-control"
                        value={editForm.option_c}
                        onChange={(e) => setEditForm({ ...editForm, option_c: e.target.value })}
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-semibold small">Option D</label>
                      <input
                        type="text"
                        className="form-control"
                        value={editForm.option_d}
                        onChange={(e) => setEditForm({ ...editForm, option_d: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-bold small">Correct Answer Key</label>
                    <select
                      className="form-select"
                      value={editForm.correct_answer}
                      onChange={(e) => setEditForm({ ...editForm, correct_answer: e.target.value })}
                    >
                      <option value="A">Option A</option>
                      <option value="B">Option B</option>
                      <option value="C">Option C</option>
                      <option value="D">Option D</option>
                    </select>
                  </div>
                </div>

                <div className="modal-footer border-0 pt-0">
                  <button type="button" className="btn btn-outline-secondary rounded-pill px-4" onClick={() => setEditingQuestion(null)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary rounded-pill px-4 fw-bold" disabled={updating}>
                    {updating ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MockTestManagement;
