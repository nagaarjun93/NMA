import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { parseQuestionFile, saveBulkQuestions } from '../../services/adminService';

const TOPIC_OPTIONS = [
  // 12 Aptitude Topics
  { category: 'Quantitative Aptitude', topic: 'Vedic Math/Simplification' },
  { category: 'Quantitative Aptitude', topic: 'Ratio and Proportion/HCF and LCM' },
  { category: 'Quantitative Aptitude', topic: 'Percentage' },
  { category: 'Quantitative Aptitude', topic: 'Time and Work/Pipes and Cisterns' },
  { category: 'Quantitative Aptitude', topic: 'Time Speed Distance' },
  { category: 'Quantitative Aptitude', topic: 'Problems on Trains/Boats and Streams' },
  { category: 'Quantitative Aptitude', topic: 'Profit and Loss' },
  { category: 'Quantitative Aptitude', topic: 'Ages' },
  { category: 'Quantitative Aptitude', topic: 'Simple Interest' },
  { category: 'Quantitative Aptitude', topic: 'Compound Interest' },
  { category: 'Quantitative Aptitude', topic: 'Permutation and Combination' },
  { category: 'Quantitative Aptitude', topic: 'Probability' },

  // 7 Reasoning Topics
  { category: 'Logical Reasoning', topic: 'Alphabet Test/Letter Series' },
  { category: 'Logical Reasoning', topic: 'Blood Relation' },
  { category: 'Logical Reasoning', topic: 'Coding Decoding' },
  { category: 'Logical Reasoning', topic: 'Syllogism' },
  { category: 'Logical Reasoning', topic: 'MOT' },
  { category: 'Logical Reasoning', topic: 'Seating Arrangement/Puzzle' },
  { category: 'Logical Reasoning', topic: 'Direction Test' },
];

const UploadCSV = () => {
  const [selectedTopicIndex, setSelectedTopicIndex] = useState(0);
  const [file, setFile] = useState(null);
  
  // Parse & Preview States
  const [parsing, setParsing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [previewResult, setPreviewResult] = useState(null);
  
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [resultMsg, setResultMsg] = useState('');

  const navigate = useNavigate();

  const currentPreset = TOPIC_OPTIONS[selectedTopicIndex] || TOPIC_OPTIONS[0];

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      const ext = selectedFile.name.split('.').pop().toLowerCase();
      if (!['csv', 'pdf', 'doc', 'docx', 'txt'].includes(ext)) {
        setError('Invalid file type. Please select a PDF (.pdf), Word (.doc/.docx), or CSV (.csv) file.');
        setFile(null);
        setPreviewResult(null);
        return;
      }
      setFile(selectedFile);
      setError('');
      setSuccess(false);
      setPreviewResult(null);
    }
  };

  const handleParsePreview = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Please select a PDF, DOC, or CSV file to parse.');
      return;
    }

    setParsing(true);
    setError('');
    setSuccess(false);
    setPreviewResult(null);

    try {
      const data = await parseQuestionFile(file, currentPreset.category, currentPreset.topic);
      setPreviewResult(data);
      if (!data.questions || data.questions.length === 0) {
        setError('No valid questions found in file. Ensure questions follow the required layout structure with 4 options.');
      }
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message || 
        (typeof err.response?.data === 'string' ? err.response.data : null) || 
        'Document parsing failure. Please verify file format and guidelines.'
      );
    } finally {
      setParsing(false);
    }
  };

  const handleConfirmSave = async () => {
    if (!previewResult || !previewResult.questions || previewResult.questions.length === 0) {
      setError('No parsed questions to save.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      const res = await saveBulkQuestions(previewResult.questions);
      setSuccess(true);
      setResultMsg(res.message || `Successfully saved ${previewResult.questions.length} questions to database!`);
      setFile(null);
      setPreviewResult(null);

      setTimeout(() => {
        navigate(`/admin/questions?topic=${encodeURIComponent(currentPreset.topic)}&category=${encodeURIComponent(currentPreset.category)}`);
      }, 2000);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || err.response?.data || 'Failed to save questions to database.');
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadSampleCsv = () => {
    const sampleContent = `question_text,option_a,option_b,option_c,option_d,correct_answer,category,topic
"What is 25 * 12?","250","300","350","400","B","${currentPreset.category}","${currentPreset.topic}"
"Which number is a prime number?","4","6","7","9","C","${currentPreset.category}","${currentPreset.topic}"
"Find the missing term in pattern: 2, 4, 8, 16, ?","24","28","32","36","C","${currentPreset.category}","${currentPreset.topic}"`;

    const blob = new Blob([sampleContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `sample_${currentPreset.topic.toLowerCase().replace(/[^a-z0-9]/g, '_')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="container py-5 my-md-2">
      <div className="d-flex align-items-center justify-content-between mb-4 animate-fade-in flex-wrap gap-2">
        <div>
          <h3 className="fw-bold text-dark mb-1">Bulk Question Upload per Topic</h3>
          <p className="text-secondary small mb-0">Upload questions in PDF, Word (DOC/DOCX), or CSV format for any topic with live parsing preview</p>
        </div>
        <div className="d-flex gap-2">
          <button onClick={handleDownloadSampleCsv} className="btn btn-outline-success rounded-pill px-3 btn-sm">
            <i className="bi bi-download me-1"></i> Download Sample CSV
          </button>
          <button onClick={() => navigate('/admin/dashboard')} className="btn btn-outline-secondary rounded-pill px-3 btn-sm">
            Back to Dashboard
          </button>
        </div>
      </div>

      <div className="row g-4 animate-fade-in">
        {/* Left Form: Topic Picker & File Selection */}
        <div className="col-lg-6">
          <div className="card border-0 shadow-sm rounded-4 p-4 p-md-5">
            {success && (
              <div className="alert alert-success d-flex align-items-start small mb-4 py-3" role="alert">
                <i className="bi bi-check-circle-fill me-2 fs-5 text-success mt-0.5"></i>
                <div>
                  <h6 className="alert-heading fw-bold mb-1">Import Complete</h6>
                  <p className="mb-0 small">{resultMsg}</p>
                  <p className="mt-2 mb-0 small text-secondary text-opacity-75">Redirecting to questions database...</p>
                </div>
              </div>
            )}

            {error && (
              <div className="alert alert-danger d-flex align-items-center small mb-4 py-3" role="alert">
                <i className="bi bi-exclamation-triangle-fill me-2 fs-5 text-danger"></i>
                <div>{error}</div>
              </div>
            )}

            <form onSubmit={handleParsePreview}>
              {/* Select Target Topic */}
              <div className="mb-4">
                <label className="form-label fw-bold text-dark small uppercase tracking-wider">
                  Target Topic / Category <span className="text-danger">*</span>
                </label>
                <select
                  className="form-select bg-light rounded-3 font-medium text-dark"
                  value={selectedTopicIndex}
                  onChange={(e) => {
                    setSelectedTopicIndex(Number(e.target.value));
                    setPreviewResult(null);
                    setError('');
                  }}
                  disabled={parsing || saving}
                >
                  <optgroup label="Quantitative Aptitude (12 Topics)">
                    {TOPIC_OPTIONS.slice(0, 12).map((opt, i) => (
                      <option key={i} value={i}>
                        Quantitative: {opt.topic}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Logical Reasoning (7 Topics)">
                    {TOPIC_OPTIONS.slice(12).map((opt, i) => (
                      <option key={i + 12} value={i + 12}>
                        Reasoning: {opt.topic}
                      </option>
                    ))}
                  </optgroup>
                </select>
                <div className="form-text text-muted fs-8 mt-1">
                  Selected Subject: <strong>{currentPreset.category}</strong> &bull; Topic: <strong>{currentPreset.topic}</strong>
                </div>
              </div>

              {/* File Upload Picker */}
              <div className="mb-4">
                <label htmlFor="questionFile" className="form-label fw-semibold text-secondary small">
                  Choose Question File (PDF, DOC, DOCX, CSV) <span className="text-danger">*</span>
                </label>
                <input
                  type="file"
                  className="form-control bg-light"
                  id="questionFile"
                  accept=".pdf,.doc,.docx,.csv,.txt"
                  onChange={handleFileChange}
                  disabled={parsing || saving}
                  required
                />
                <div className="form-text text-muted small mt-2">
                  Accepted formats: PDF (.pdf), Word (.doc/.docx), or CSV (.csv). Max size: 10MB.
                </div>
              </div>

              {file && (
                <div className="card bg-light border-light-subtle mb-4 p-3 rounded-3">
                  <div className="d-flex align-items-center justify-content-between">
                    <div className="d-flex align-items-center">
                      <i className={`bi ${file.name.endsWith('.pdf') ? 'bi-file-earmark-pdf-fill text-danger' : file.name.endsWith('.csv') ? 'bi-file-earmark-spreadsheet-fill text-success' : 'bi-file-earmark-word-fill text-primary'} fs-3 me-3`}></i>
                      <div>
                        <div className="fw-bold text-dark text-truncate" style={{ maxWidth: '240px' }}>{file.name}</div>
                        <div className="text-secondary small font-monospace">{(file.size / 1024).toFixed(2)} KB</div>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-outline-danger btn-sm border-0 rounded-circle"
                      onClick={() => { setFile(null); setPreviewResult(null); }}
                      disabled={parsing || saving}
                    >
                      <i className="bi bi-x-lg"></i>
                    </button>
                  </div>
                </div>
              )}

              <button
                type="submit"
                className="btn btn-primary px-5 py-3 rounded-pill fw-bold shadow-sm w-100"
                style={{ backgroundColor: '#2f3b96', borderColor: '#2f3b96' }}
                disabled={parsing || saving || !file}
              >
                {parsing ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                    Parsing Document &amp; Validating Options...
                  </>
                ) : (
                  <>
                    <i className="bi bi-search me-2"></i>
                    Parse &amp; Preview Questions
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Right Info: PDF/DOC Guidelines */}
        <div className="col-lg-6">
          <div className="card border-0 shadow-sm rounded-4 p-4 bg-light">
            <h5 className="fw-bold text-dark mb-2">Required Document Format Guidelines</h5>
            <p className="text-secondary small mb-3">
              For reliable PDF and Word parsing, each question in the document must include <strong>exactly 4 options (A-D)</strong> and an answer key:
            </p>

            <div className="bg-white border rounded-3 p-3 font-monospace text-secondary fs-8 mb-3" style={{ overflowX: 'auto' }}>
              <pre className="mb-0">{`Question 1: What is the speed of a train in m/s if it runs at 90 km/hr?
A) 15 m/s
B) 20 m/s
C) 25 m/s
D) 30 m/s
Answer: C

Question 2: Which word is opposite to 'Benevolent'?
A) Kind
B) Malevolent
C) Generous
D) Compassionate
Answer: B`}</pre>
            </div>

            <ul className="text-secondary small ps-3 mb-0 space-y-1">
              <li>Each question line should start with <code>Question 1:</code> or <code>1.</code></li>
              <li>Exactly 4 options must be present labeled <code>A)</code>, <code>B)</code>, <code>C)</code>, <code>D)</code>.</li>
              <li>Mark the correct answer using <code>Answer: A</code> (or B, C, D).</li>
              <li>Questions with missing or less than 4 options will be reported and skipped safely.</li>
            </ul>
          </div>
        </div>
      </div>

      {/* PREVIEW MODAL / TABLE SECTION */}
      {previewResult && (
        <div className="mt-5 card border-0 shadow-lg rounded-4 p-4 p-md-5 bg-white border-top border-4 border-primary animate-fade-in">
          <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between mb-4 gap-3">
            <div>
              <span className="badge bg-primary-subtle text-primary border rounded-pill px-3 py-1 fw-bold mb-2">
                Document Parsing Preview
              </span>
              <h4 className="fw-bold text-dark mb-1">Parsed Questions Preview ({previewResult.questions ? previewResult.questions.length : 0})</h4>
              <p className="text-secondary small mb-0">
                Target Topic: <strong>{currentPreset.topic}</strong> &bull; Valid: <span className="fw-bold text-success">{previewResult.validCount || 0}</span> &bull; Skipped Malformed: <span className="fw-bold text-danger">{previewResult.skippedCount || 0}</span>
              </p>
            </div>

            <button
              onClick={handleConfirmSave}
              disabled={saving || !previewResult.questions || previewResult.questions.length === 0}
              className="btn btn-success px-5 py-3 rounded-pill fw-bold shadow-md flex items-center gap-2"
            >
              {saving ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                  Saving to Database...
                </>
              ) : (
                <>
                  <i className="bi bi-check-circle-fill me-1"></i> Confirm &amp; Save {previewResult.questions?.length || 0} Questions
                </>
              )}
            </button>
          </div>

          {/* Validation Warnings Alert if any skipped */}
          {previewResult.skippedCount > 0 && (
            <div className="alert alert-warning small rounded-3 mb-4 p-3 border-0">
              <div className="fw-bold mb-1">
                <i className="bi bi-exclamation-triangle-fill me-1"></i> {previewResult.skippedCount} Question(s) Skipped due to Format Errors:
              </div>
              <ul className="mb-0 ps-3">
                {previewResult.errors && previewResult.errors.slice(0, 5).map((err, i) => (
                  <li key={i}>{err}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Preview Table */}
          <div className="table-responsive border rounded-4 bg-light">
            <table className="table align-middle table-hover mb-0">
              <thead className="table-light">
                <tr>
                  <th className="border-0 small fw-bold text-secondary">#</th>
                  <th className="border-0 small fw-bold text-secondary">Question Text</th>
                  <th className="border-0 small fw-bold text-secondary">Options (A - D)</th>
                  <th className="border-0 small fw-bold text-secondary text-center">Correct Key</th>
                </tr>
              </thead>
              <tbody>
                {previewResult.questions && previewResult.questions.map((q, idx) => (
                  <tr key={idx}>
                    <td className="fw-bold text-muted small">{idx + 1}</td>
                    <td className="fw-semibold text-dark small" style={{ maxWidth: '380px' }}>
                      {q.question_text || q.questionText}
                    </td>
                    <td>
                      <div className="fs-8 text-secondary grid grid-cols-2 gap-1">
                        <div><strong>A:</strong> {q.option_a || q.optionA}</div>
                        <div><strong>B:</strong> {q.option_b || q.optionB}</div>
                        <div><strong>C:</strong> {q.option_c || q.optionC}</div>
                        <div><strong>D:</strong> {q.option_d || q.optionD}</div>
                      </div>
                    </td>
                    <td className="text-center">
                      <span className="badge bg-success text-white rounded-circle p-2 fw-extrabold" style={{ width: '32px', height: '32px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                        {q.correct_answer || q.correctAnswer || 'A'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default UploadCSV;
