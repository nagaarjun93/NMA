import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  getWeeklyTests,
  uploadWeeklyTestQuestions,
  uploadCSV,
  addQuestion,
  updateQuestion,
  deleteQuestion,
  getQuestions as getAdminQuestions,
} from '../../services/adminService';

const QuestionUpload = () => {
  const [searchParams] = useSearchParams();
  const initialTestId = searchParams.get('weekly_test_id') || '';
  const navigate = useNavigate();

  // State
  const [weeklyTests, setWeeklyTests] = useState([]);
  const [selectedTestId, setSelectedTestId] = useState(initialTestId);

  // Questions for selected test
  const [questions, setQuestions] = useState([]);
  const [listLoading, setListLoading] = useState(false);

  // Active Tab: 'csv' or 'manual'
  const [activeTab, setActiveTab] = useState('csv');

  // CSV File State
  const [csvFile, setCsvFile] = useState(null);
  const [csvPreview, setCsvPreview] = useState(null);

  // Manual Question Form State
  const [editingQuestionId, setEditingQuestionId] = useState(null);
  const [qText, setQText] = useState('');
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [optD, setOptD] = useState('');
  const [corrAns, setCorrAns] = useState('A');
  const [explanation, setExplanation] = useState('');

  // Status & Loading
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Fetch all weekly tests for dropdown
  const fetchTests = async () => {
    try {
      const data = await getWeeklyTests();
      setWeeklyTests(data || []);
      if (!selectedTestId && data && data.length > 0) {
        setSelectedTestId(String(data[0].id));
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Failed to load weekly tests list.');
    }
  };

  // Fetch questions for currently selected weekly test
  const fetchQuestionsForTest = async (testId) => {
    if (!testId) {
      setQuestions([]);
      return;
    }
    try {
      setListLoading(true);
      const data = await getAdminQuestions('', '', '', testId);
      setQuestions(data || []);
    } catch (err) {
      console.error('Error loading questions for test:', err);
    } finally {
      setListLoading(false);
    }
  };

  useEffect(() => {
    fetchTests();
  }, []);

  useEffect(() => {
    if (selectedTestId) {
      fetchQuestionsForTest(selectedTestId);
    }
  }, [selectedTestId]);

  // CSV File Format Client-Side Validation
  const handleCsvChange = (e) => {
    const selected = e.target.files[0];
    setErrorMsg('');
    setSuccessMsg('');
    setCsvPreview(null);

    if (!selected) {
      setCsvFile(null);
      return;
    }

    if (!selected.name.toLowerCase().endsWith('.csv') && selected.type !== 'text/csv') {
      setErrorMsg('Invalid CSV format. Please use the provided sample format.');
      setCsvFile(null);
      return;
    }

    setCsvFile(selected);

    // Validate headers client side
    const reader = new FileReader();
    reader.onload = (evt) => {
      const text = evt.target.result;
      const lines = text.split(/\r\n|\n/);
      if (lines.length > 0) {
        const headerLine = lines[0].toLowerCase();
        const requiredFields = ['question', 'option_a', 'option_b', 'option_c', 'option_d', 'correct_answer'];
        const missingFields = requiredFields.filter((field) => !headerLine.includes(field));

        if (missingFields.length > 0) {
          setErrorMsg('Invalid CSV format. Please use the provided sample format.');
        } else {
          setCsvPreview({
            name: selected.name,
            sizeKb: (selected.size / 1024).toFixed(2),
            rowCount: lines.filter((l) => l.trim().length > 0).length - 1,
          });
        }
      }
    };
    reader.readAsText(selected);
  };

  // Submit CSV Upload
  const handleCsvUpload = async (e) => {
    e.preventDefault();
    if (!selectedTestId) {
      setErrorMsg('Please select a Weekly Test before uploading.');
      return;
    }
    if (!csvFile) {
      setErrorMsg('Invalid CSV format. Please use the provided sample format.');
      return;
    }

    try {
      setLoading(true);
      setErrorMsg('');
      setSuccessMsg('');

      try {
        await uploadWeeklyTestQuestions(selectedTestId, csvFile);
      } catch (firstErr) {
        if (firstErr.response && firstErr.response.status === 404) {
          // Fallback to legacy bulk import endpoint with weekly_test_id param if server running without hot-reload
          await uploadCSV(csvFile, null, selectedTestId);
        } else {
          throw firstErr;
        }
      }

      setSuccessMsg('Questions uploaded successfully.');
      setCsvFile(null);
      setCsvPreview(null);
      await fetchQuestionsForTest(selectedTestId);
    } catch (err) {
      console.error(err);
      const serverErr = err.response?.data?.message || (typeof err.response?.data === 'string' ? err.response.data : err.message);
      setErrorMsg(serverErr || 'Invalid CSV format. Please use the provided sample format.');
    } finally {
      setLoading(false);
    }
  };

  // Reset Manual Form
  const resetManualForm = () => {
    setEditingQuestionId(null);
    setQText('');
    setOptA('');
    setOptB('');
    setOptC('');
    setOptD('');
    setCorrAns('A');
    setExplanation('');
  };

  // Edit question click
  const handleEditQuestion = (q) => {
    setEditingQuestionId(q.id);
    setQText(q.question_text || q.questionText || '');
    setOptA(q.option_a || q.optionA || '');
    setOptB(q.option_b || q.optionB || '');
    setOptC(q.option_c || q.optionC || '');
    setOptD(q.option_d || q.optionD || '');
    setCorrAns(q.correct_answer || q.correctAnswer || 'A');
    setExplanation(q.explanation || '');
    setActiveTab('manual');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Submit Manual Add/Edit Question
  const handleManualSubmit = async (e) => {
    e.preventDefault();
    if (!selectedTestId) {
      setErrorMsg('Please select a Weekly Test before adding questions.');
      return;
    }

    const selectedTest = weeklyTests.find((t) => String(t.id) === String(selectedTestId));
    const topicName = selectedTest ? selectedTest.topic : 'Quantitative Aptitude';

    try {
      setLoading(true);
      setErrorMsg('');
      setSuccessMsg('');

      const payload = {
        question_text: qText,
        option_a: optA,
        option_b: optB,
        option_c: optC,
        option_d: optD,
        correct_answer: corrAns,
        category: topicName,
        topic: topicName,
        explanation: explanation,
        weekly_test_id: parseInt(selectedTestId, 10),
      };

      if (editingQuestionId) {
        await updateQuestion(editingQuestionId, payload);
        setSuccessMsg('Question updated successfully!');
      } else {
        await addQuestion(payload);
        setSuccessMsg('Question created and linked to Weekly Test successfully!');
      }

      resetManualForm();
      fetchQuestionsForTest(selectedTestId);
    } catch (err) {
      console.error(err);
      setErrorMsg(err.response?.data?.message || err.response?.data || 'Failed to save question.');
    } finally {
      setLoading(false);
    }
  };

  // Delete Question
  const handleDeleteQuestion = async (qId) => {
    if (!window.confirm('Are you sure you want to delete this question?')) return;
    try {
      setLoading(true);
      await deleteQuestion(qId);
      setSuccessMsg('Question deleted successfully.');
      fetchQuestionsForTest(selectedTestId);
    } catch (err) {
      console.error(err);
      setErrorMsg('Failed to delete question.');
    } finally {
      setLoading(false);
    }
  };

  const selectedTestObj = weeklyTests.find((t) => String(t.id) === String(selectedTestId));

  return (
    <div className="container py-5 my-md-2 animate-fade-in">
      {/* Top Header */}
      <div className="d-flex flex-column flex-md-row align-items-start align-items-md-center justify-content-between mb-4 gap-3">
        <div>
          <h2 className="fw-extrabold text-dark mb-1">Question Upload &amp; Assignment</h2>
          <p className="text-secondary small mb-0">
            Upload CSV files or manually add questions to link directly to a specific Weekly Assessment.
          </p>
        </div>
        <div className="d-flex gap-2">
          <button
            onClick={() => navigate('/admin/weekly')}
            className="btn btn-outline-secondary rounded-pill px-4 fw-bold small flex items-center gap-1.5"
          >
            <i className="bi bi-arrow-left"></i> Weekly Tests Portal
          </button>
        </div>
      </div>

      {/* Success / Error Banners */}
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

      {/* Select Target Weekly Test Card */}
      <div className="card border-0 shadow-sm rounded-4 p-4 mb-4 bg-gradient text-dark border-start border-4 border-primary">
        <div className="row align-items-center g-3">
          <div className="col-md-7">
            <label className="form-label text-secondary small fw-bold uppercase">
              Select Target Weekly Test
            </label>
            <select
              className="form-select rounded-3 font-semibold text-dark"
              value={selectedTestId}
              onChange={(e) => {
                setSelectedTestId(e.target.value);
                setSuccessMsg('');
                setErrorMsg('');
              }}
            >
              <option value="" disabled>Choose a weekly test...</option>
              {weeklyTests.map((t) => (
                <option key={t.id} value={t.id}>
                  Week {t.week_number || '1'}: {t.title || t.week_name} ({t.topic}) - Status: {t.status}
                </option>
              ))}
            </select>
          </div>
          {selectedTestObj && (
            <div className="col-md-5">
              <div className="p-3 bg-light rounded-3 border">
                <div className="fw-bold text-dark small">{selectedTestObj.title || selectedTestObj.week_name}</div>
                <div className="text-muted fs-7">Topic: {selectedTestObj.topic} &bull; Duration: {selectedTestObj.duration} mins</div>
                <div className="text-secondary fs-8 mt-1">Status: <span className="fw-bold text-primary">{selectedTestObj.status}</span></div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Upload Methods Section (Tabs: CSV vs Manual) */}
      <div className="row g-4 mb-5">
        <div className="col-lg-12">
          <div className="card border-0 shadow-sm rounded-4 p-4">
            <div className="d-flex gap-3 border-bottom pb-3 mb-4">
              <button
                type="button"
                onClick={() => setActiveTab('csv')}
                className={`btn rounded-pill px-4 fw-bold small ${
                  activeTab === 'csv' ? 'btn-primary' : 'btn-light text-secondary'
                }`}
                style={activeTab === 'csv' ? { backgroundColor: '#2f3b96', borderColor: '#2f3b96' } : {}}
              >
                <i className="bi bi-file-earmark-spreadsheet me-2"></i> CSV Bulk Upload
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('manual')}
                className={`btn rounded-pill px-4 fw-bold small ${
                  activeTab === 'manual' ? 'btn-primary' : 'btn-light text-secondary'
                }`}
                style={activeTab === 'manual' ? { backgroundColor: '#2f3b96', borderColor: '#2f3b96' } : {}}
              >
                <i className="bi bi-pencil-square me-2"></i> Add Question Manually
              </button>
            </div>

            {/* TAB 1: CSV BULK UPLOAD */}
            {activeTab === 'csv' && (
              <form onSubmit={handleCsvUpload} className="animate-fade-in">
                <div className="row g-4">
                  <div className="col-md-7">
                    <label className="form-label text-secondary small fw-bold">Select CSV File</label>
                    <input
                      type="file"
                      accept=".csv"
                      className="form-control rounded-3 bg-light"
                      onChange={handleCsvChange}
                      required
                    />
                    <div className="form-text text-muted small mt-2">
                      CSV layout requirement: <code>question_text, option_a, option_b, option_c, option_d, correct_answer</code>
                    </div>

                    {csvPreview && (
                      <div className="card bg-success bg-opacity-10 border border-success-subtle p-3 rounded-3 mt-3">
                        <div className="d-flex align-items-center justify-content-between">
                          <div>
                            <div className="fw-bold text-success small">{csvPreview.name}</div>
                            <div className="text-secondary fs-7">
                              {csvPreview.sizeKb} KB &bull; ~{csvPreview.rowCount} Question Rows detected
                            </div>
                          </div>
                          <span className="badge bg-success text-white">Valid Format</span>
                        </div>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={loading || !csvFile || !selectedTestId}
                      className="btn btn-success px-5 py-2.5 rounded-pill fw-bold mt-4 shadow-sm"
                    >
                      {loading ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                          Importing &amp; Linking...
                        </>
                      ) : (
                        'Upload & Link Questions to Test'
                      )}
                    </button>
                  </div>

                  <div className="col-md-5">
                    <div className="p-3 bg-light rounded-3 border">
                      <h6 className="fw-bold text-dark mb-2 small">CSV Sample Format</h6>
                      <pre className="p-2 bg-white border rounded font-monospace text-secondary fs-8 mb-0" style={{ overflowX: 'auto' }}>
                        question_text,option_a,option_b,option_c,option_d,correct_answer<br/>
                        What is 15 * 12?,160,180,200,210,B
                      </pre>
                    </div>
                  </div>
                </div>
              </form>
            )}

            {/* TAB 2: MANUAL QUESTION ADD/EDIT */}
            {activeTab === 'manual' && (
              <form onSubmit={handleManualSubmit} className="animate-fade-in">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h6 className="fw-bold text-dark mb-0">
                    {editingQuestionId ? 'Edit Linked Question' : 'Add New Linked Question'}
                  </h6>
                  {editingQuestionId && (
                    <button type="button" onClick={resetManualForm} className="btn btn-sm btn-outline-secondary rounded-pill px-3">
                      Cancel Edit
                    </button>
                  )}
                </div>

                <div className="row g-3">
                  <div className="col-12">
                    <label className="form-label text-secondary small fw-bold">Question Text</label>
                    <textarea
                      className="form-control rounded-3"
                      rows="3"
                      placeholder="Enter question text..."
                      value={qText}
                      onChange={(e) => setQText(e.target.value)}
                      required
                    ></textarea>
                  </div>

                  <div className="col-md-6">
                    <label className="form-label text-secondary small fw-bold">Option A</label>
                    <input
                      type="text"
                      className="form-control rounded-3"
                      placeholder="Option A text"
                      value={optA}
                      onChange={(e) => setOptA(e.target.value)}
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label text-secondary small fw-bold">Option B</label>
                    <input
                      type="text"
                      className="form-control rounded-3"
                      placeholder="Option B text"
                      value={optB}
                      onChange={(e) => setOptB(e.target.value)}
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label text-secondary small fw-bold">Option C</label>
                    <input
                      type="text"
                      className="form-control rounded-3"
                      placeholder="Option C text"
                      value={optC}
                      onChange={(e) => setOptC(e.target.value)}
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label text-secondary small fw-bold">Option D</label>
                    <input
                      type="text"
                      className="form-control rounded-3"
                      placeholder="Option D text"
                      value={optD}
                      onChange={(e) => setOptD(e.target.value)}
                      required
                    />
                  </div>

                  <div className="col-md-4">
                    <label className="form-label text-secondary small fw-bold">Correct Answer Key</label>
                    <select
                      className="form-select rounded-3 fw-bold text-success"
                      value={corrAns}
                      onChange={(e) => setCorrAns(e.target.value)}
                      required
                    >
                      <option value="A">Option A</option>
                      <option value="B">Option B</option>
                      <option value="C">Option C</option>
                      <option value="D">Option D</option>
                    </select>
                  </div>

                  <div className="col-md-8">
                    <label className="form-label text-secondary small fw-bold">Explanation (Optional)</label>
                    <input
                      type="text"
                      className="form-control rounded-3"
                      placeholder="Step-by-step solution logic..."
                      value={explanation}
                      onChange={(e) => setExplanation(e.target.value)}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading || !selectedTestId}
                  className="btn btn-primary px-5 py-2.5 rounded-pill fw-bold mt-4 shadow-sm"
                  style={{ backgroundColor: '#2f3b96', borderColor: '#2f3b96' }}
                >
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                      Saving Question...
                    </>
                  ) : editingQuestionId ? (
                    'Update Question'
                  ) : (
                    'Add & Link Question to Test'
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Linked Questions Table Section */}
      <div className="card border-0 shadow-sm rounded-4 p-4">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h5 className="fw-bold text-dark mb-0">
            Questions Linked to Selected Weekly Test ({questions.length})
          </h5>
          <span className="badge bg-light text-dark border px-3 py-1.5 rounded-pill small">
            Test ID: {selectedTestId || 'None'}
          </span>
        </div>

        {listLoading ? (
          <div className="d-flex justify-content-center py-5">
            <div className="spinner-border text-primary" role="status"></div>
          </div>
        ) : questions.length === 0 ? (
          <div className="text-center py-5">
            <i className="bi bi-question-circle fs-1 text-muted mb-2 d-block"></i>
            <span className="text-secondary small font-semibold">
              No questions uploaded or linked to this Weekly Test yet. Use the upload section above to add questions.
            </span>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table align-middle table-hover">
              <thead className="table-light">
                <tr>
                  <th className="border-0 small fw-bold text-secondary">#</th>
                  <th className="border-0 small fw-bold text-secondary">Question Text</th>
                  <th className="border-0 small fw-bold text-secondary">Options</th>
                  <th className="border-0 small fw-bold text-secondary">Correct Answer</th>
                  <th className="border-0 small fw-bold text-secondary text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {questions.map((q, index) => (
                  <tr key={q.id}>
                    <td className="fw-bold text-muted small">{index + 1}</td>
                    <td className="fw-semibold text-dark small" style={{ maxWidth: '350px' }}>
                      {q.question_text || q.questionText}
                    </td>
                    <td>
                      <div className="fs-8 text-secondary">
                        <div><strong>A:</strong> {q.option_a || q.optionA}</div>
                        <div><strong>B:</strong> {q.option_b || q.optionB}</div>
                        <div><strong>C:</strong> {q.option_c || q.optionC}</div>
                        <div><strong>D:</strong> {q.option_d || q.optionD}</div>
                      </div>
                    </td>
                    <td>
                      <span className="badge bg-success bg-opacity-10 text-success border border-success-subtle rounded-pill px-3 py-1 fw-extrabold">
                        {q.correct_answer || q.correctAnswer || 'A'}
                      </span>
                    </td>
                    <td className="text-end">
                      <div className="btn-group btn-group-sm">
                        <button
                          onClick={() => handleEditQuestion(q)}
                          className="btn btn-outline-primary rounded-circle me-1"
                          title="Edit Question"
                        >
                          <i className="bi bi-pencil"></i>
                        </button>
                        <button
                          onClick={() => handleDeleteQuestion(q.id)}
                          className="btn btn-outline-danger rounded-circle"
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
    </div>
  );
};

export default QuestionUpload;
