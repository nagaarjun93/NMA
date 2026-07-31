import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { getQuestions, deleteQuestion } from '../../services/adminService';
import { getFileUrl } from '../../services/api';


const ViewQuestions = () => {
  const [searchParams] = useSearchParams();
  const topicFilter = searchParams.get('topic') || '';
  const categoryFilter = searchParams.get('category') || '';

  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchText, setSearchText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(categoryFilter);
  const [selectedTopic, setSelectedTopic] = useState(topicFilter);
  const [deletingId, setDeletingId] = useState(null);

  const navigate = useNavigate();

  const fetchQuestions = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await getQuestions(searchText, selectedCategory, selectedTopic);
      setQuestions(data || []);
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message ||
        'Failed to query question records.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuestions();
  }, [selectedCategory, selectedTopic]);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this question?')) return;

    setDeletingId(id);
    try {
      await deleteQuestion(id);
      setQuestions((prev) => prev.filter((q) => q.id !== id));
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message ||
        'Failed to remove question record.'
      );
    } finally {
      setDeletingId(null);
    }
  };

  const filteredQuestions = questions.filter((q) => {
    const textMatch =
      !searchText ||
      q.question_text?.toLowerCase().includes(searchText.toLowerCase()) ||
      q.questionText?.toLowerCase().includes(searchText.toLowerCase()) ||
      q.option_a?.toLowerCase().includes(searchText.toLowerCase()) ||
      q.option_b?.toLowerCase().includes(searchText.toLowerCase()) ||
      q.option_c?.toLowerCase().includes(searchText.toLowerCase()) ||
      q.option_d?.toLowerCase().includes(searchText.toLowerCase());

    const catMatch = !selectedCategory || q.category?.toLowerCase() === selectedCategory.toLowerCase();
    const topMatch = !selectedTopic || q.topic?.toLowerCase() === selectedTopic.toLowerCase();

    return textMatch && catMatch && topMatch;
  });

  const getQueryString = () => {
    if (!selectedTopic && !selectedCategory) return '';
    return `?topic=${encodeURIComponent(selectedTopic || '')}&category=${encodeURIComponent(selectedCategory || '')}`;
  };

  return (
    <div className="bg-surface text-on-surface min-h-screen py-8 px-4 md:px-gutter animate-fade-in">
      <div className="max-w-container-max mx-auto">
        {/* Header Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-4 border-b border-border-subtle">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-3 py-1 bg-locked-warning/10 text-locked-warning rounded-full text-xs font-bold uppercase tracking-wider border border-locked-warning/30">
                Admin Question Management
              </span>
              {selectedTopic && (
                <span className="px-3 py-1 bg-primary text-white rounded-full text-xs font-bold">
                  Topic: {selectedTopic}
                </span>
              )}
            </div>
            <h1 className="text-3xl font-extrabold text-primary">
              {selectedTopic ? `Manage Questions: ${selectedTopic}` : 'All Questions Bank'}
            </h1>
            <p className="text-body-md text-on-surface-variant">
              Manage questions exclusively for {selectedTopic ? selectedTopic : 'all categories'}.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* TWO SEPARATE ACTION BUTTONS: ADD QUESTION & ADD QUESTION VIA FILE */}
            <Link
              to={`/admin/questions/add${getQueryString()}`}
              className="px-4 py-2.5 bg-primary text-white font-bold text-sm rounded-xl shadow-md hover:opacity-90 transition-all flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-[18px]">add</span>
              ➕ Add Question
            </Link>

            <Link
              to={`/admin/questions/add-file${getQueryString()}`}
              className="px-4 py-2.5 bg-secondary text-white font-bold text-sm rounded-xl shadow-md hover:opacity-90 transition-all flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-[18px]">upload_file</span>
              📁 Add Question via File
            </Link>

            <Link
              to="/"
              className="px-4 py-2.5 bg-surface-container border border-border-subtle font-bold text-sm text-on-surface rounded-xl hover:bg-surface-container-high transition-colors flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-[18px]">home</span>
              Back to Topics
            </Link>
          </div>
        </div>

        {/* Filter Panel */}
        <div className="bg-surface-container-lowest border border-border-subtle rounded-xl p-4 mb-6 shadow-sm flex flex-col md:flex-row gap-4 items-center">
          <div className="flex-1 w-full relative">
            <span className="material-symbols-outlined absolute left-3 top-3 text-on-surface-variant text-[20px]">
              search
            </span>
            <input
              type="text"
              placeholder="Search question text or options A/B/C/D..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-surface-container rounded-lg border border-border-subtle text-body-md font-medium"
            />
          </div>

          {selectedTopic && (
            <button
              onClick={() => setSelectedTopic('')}
              className="px-3.5 py-2 bg-error-container text-on-error-container text-xs font-bold rounded-lg flex items-center gap-1.5 hover:opacity-80 transition-opacity"
            >
              <span className="material-symbols-outlined text-[16px]">close</span>
              Clear Topic Filter ({selectedTopic})
            </button>
          )}
        </div>

        {/* Loading State */}
        {loading && (
          <div className="py-16 text-center">
            <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-on-surface-variant font-medium animate-pulse">Loading topic question records...</p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="p-6 bg-error-container text-on-error-container rounded-xl border border-error/20 text-center mb-6">
            <p className="font-bold">{error}</p>
          </div>
        )}

        {/* Zero-Questions Empty State */}
        {!loading && !error && filteredQuestions.length === 0 && (
          <div className="py-16 text-center bg-surface-container-lowest rounded-xl border border-border-subtle p-8 shadow-sm">
            <span className="material-symbols-outlined text-[48px] text-outline mb-2">folder_off</span>
            <h3 className="text-title-md font-bold text-on-surface mb-2">
              {selectedTopic ? `No questions added yet for topic "${selectedTopic}"` : 'No Question Records Found'}
            </h3>
            <p className="text-body-md text-on-surface-variant mb-6 max-w-lg mx-auto">
              {selectedTopic
                ? `This topic currently has 0 questions. Choose an option below to add questions to ${selectedTopic}.`
                : 'Try adjusting your search keyword or topic filter.'}
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link
                to={`/admin/questions/add${getQueryString()}`}
                className="px-5 py-3 bg-primary text-white font-bold rounded-xl text-sm shadow-md hover:opacity-90 transition-all inline-flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-[18px]">add</span>
                ➕ Add Question
              </Link>

              <Link
                to={`/admin/questions/add-file${getQueryString()}`}
                className="px-5 py-3 bg-secondary text-white font-bold rounded-xl text-sm shadow-md hover:opacity-90 transition-all inline-flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-[18px]">upload_file</span>
                📁 Add Question via File
              </Link>
            </div>
          </div>
        )}

        {/* Questions List (Admin CRUD View) */}
        {!loading && !error && filteredQuestions.length > 0 && (
          <div className="space-y-6">
            <div className="flex justify-between items-center text-sm text-on-surface-variant font-bold">
              <span>Showing {filteredQuestions.length} Question(s) for {selectedTopic || 'all topics'}</span>
            </div>

            {filteredQuestions.map((q) => {
              const qText = q.question_text || q.questionText;
              const optA = q.option_a || q.optionA;
              const optB = q.option_b || q.optionB;
              const optC = q.option_c || q.optionC;
              const optD = q.option_d || q.optionD;
              const corrAns = q.correct_answer || q.correctAnswer;
              const filePath = q.file_path || q.filePath;

              return (
                <div
                  key={q.id}
                  className="bg-surface-container-lowest border border-border-subtle rounded-xl p-6 shadow-sm transition-all hover:border-primary/40"
                >
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-4 pb-3 border-b border-border-subtle">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-3 py-1 bg-surface-container text-on-surface font-mono font-bold text-xs rounded-lg border border-border-subtle">
                        #{q.id}
                      </span>
                      {filePath ? (
                        <span className="px-3 py-1 bg-secondary text-white rounded-full text-xs font-bold flex items-center gap-1">
                          <span className="material-symbols-outlined text-[14px]">attach_file</span>
                          File-Based Question
                        </span>
                      ) : (
                        <span className="px-3 py-1 bg-primary text-white rounded-full text-xs font-bold flex items-center gap-1">
                          <span className="material-symbols-outlined text-[14px]">title</span>
                          Text Question
                        </span>
                      )}
                      {q.topic && (
                        <span className="px-3 py-1 bg-surface-container border border-border-subtle text-on-surface rounded-full text-xs font-bold">
                          Topic: {q.topic}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 bg-completed-success/15 text-completed-success border border-completed-success/30 rounded-full text-xs font-extrabold flex items-center gap-1">
                        <span className="material-symbols-outlined text-[16px]">verified</span>
                        Correct: Option {corrAns}
                      </span>

                      {/* Admin Edit Action */}
                      <button
                        onClick={() => navigate(`/admin/questions/edit/${q.id}`)}
                        className="px-3 py-1.5 bg-primary/10 text-primary hover:bg-primary hover:text-white transition-all text-xs font-bold rounded-lg flex items-center gap-1"
                      >
                        <span className="material-symbols-outlined text-[16px]">edit</span>
                        Edit
                      </button>

                      {/* Admin Delete Action */}
                      <button
                        onClick={() => handleDelete(q.id)}
                        disabled={deletingId === q.id}
                        className="px-3 py-1.5 bg-error/10 text-error hover:bg-error hover:text-white transition-all text-xs font-bold rounded-lg flex items-center gap-1"
                      >
                        <span className="material-symbols-outlined text-[16px]">delete</span>
                        {deletingId === q.id ? 'Deleting...' : 'Delete'}
                      </button>
                    </div>
                  </div>

                  {qText ? (
                    <h3 className="text-body-lg font-bold text-on-surface mb-3 leading-relaxed">
                      {qText}
                    </h3>
                  ) : (
                    <div className="mb-3 p-3 bg-surface-container rounded-lg border border-border-subtle text-xs text-on-surface-variant italic">
                      No question text statement. (Question statement provided in attached file)
                    </div>
                  )}

                  {filePath && (
                    <div className="mb-4 text-xs font-bold text-primary flex items-center gap-1.5 bg-surface-container p-2.5 rounded-lg border border-border-subtle w-fit">
                      <span className="material-symbols-outlined text-[18px]">attachment</span>
                      Attached Question File: <a href={getFileUrl(filePath)} target="_blank" rel="noreferrer" className="underline">{filePath}</a>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
                    <div className={`p-3 rounded-lg border text-xs font-medium ${corrAns === 'A' ? 'bg-completed-success/10 border-completed-success font-bold text-on-surface' : 'bg-surface-container border-border-subtle'}`}>
                      <strong>A:</strong> {optA}
                    </div>
                    <div className={`p-3 rounded-lg border text-xs font-medium ${corrAns === 'B' ? 'bg-completed-success/10 border-completed-success font-bold text-on-surface' : 'bg-surface-container border-border-subtle'}`}>
                      <strong>B:</strong> {optB}
                    </div>
                    <div className={`p-3 rounded-lg border text-xs font-medium ${corrAns === 'C' ? 'bg-completed-success/10 border-completed-success font-bold text-on-surface' : 'bg-surface-container border-border-subtle'}`}>
                      <strong>C:</strong> {optC}
                    </div>
                    <div className={`p-3 rounded-lg border text-xs font-medium ${corrAns === 'D' ? 'bg-completed-success/10 border-completed-success font-bold text-on-surface' : 'bg-surface-container border-border-subtle'}`}>
                      <strong>D:</strong> {optD}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default ViewQuestions;
