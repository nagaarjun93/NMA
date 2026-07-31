import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getQuestionById, getQuestions, updateQuestion, uploadQuestionFile } from '../../services/adminService';

const EditQuestion = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [questionText, setQuestionText] = useState('');
  const [optionA, setOptionA] = useState('');
  const [optionB, setOptionB] = useState('');
  const [optionC, setOptionC] = useState('');
  const [optionD, setOptionD] = useState('');
  const [correctAnswer, setCorrectAnswer] = useState('A');
  const [category, setCategory] = useState('Quantitative Aptitude');
  const [topic, setTopic] = useState('');
  const [filePath, setFilePath] = useState('');
  const [uploadingFile, setUploadingFile] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError('');

        let questionData = null;
        try {
          questionData = await getQuestionById(id);
        } catch (err) {
          console.warn('GET question by ID fallback...', err);
          const list = await getQuestions();
          questionData = list.find((q) => String(q.id) === String(id));
          if (!questionData) {
            throw new Error('Question ID was not found in active records.');
          }
        }

        setQuestionText(questionData.question_text || questionData.questionText || '');
        setOptionA(questionData.option_a || questionData.optionA || '');
        setOptionB(questionData.option_b || questionData.optionB || '');
        setOptionC(questionData.option_c || questionData.optionC || '');
        setOptionD(questionData.option_d || questionData.optionD || '');
        setCorrectAnswer(questionData.correct_answer || questionData.correctAnswer || 'A');
        setCategory(questionData.category || 'Quantitative Aptitude');
        setTopic(questionData.topic || '');
        setFilePath(questionData.file_path || questionData.filePath || '');
      } catch (err) {
        console.error(err);
        setError(
          err.message || 
          err.response?.data?.message || 
          'Failed to load question details.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadingFile(true);
    try {
      const res = await uploadQuestionFile(file);
      if (res && res.file_path) {
        setFilePath(res.file_path);
      }
    } catch (err) {
      console.error('File upload failed:', err);
    } finally {
      setUploadingFile(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const hasQuestionText = questionText && questionText.trim().length > 0;
    const hasFile = filePath && filePath.trim().length > 0;

    if (!hasQuestionText && !hasFile) {
      setError('Enter question text or attach a supporting file');
      return;
    }

    if (!optionA.trim() || !optionB.trim() || !optionC.trim() || !optionD.trim() || !correctAnswer || !category) {
      setError('Please populate all required fields (All 4 Options A-D and Correct Answer).');
      return;
    }

    setSaving(true);
    setError('');
    setSuccess(false);

    const questionData = {
      question_text: questionText ? questionText.trim() : '',
      option_a: optionA.trim(),
      option_b: optionB.trim(),
      option_c: optionC.trim(),
      option_d: optionD.trim(),
      correct_answer: correctAnswer,
      category: category,
      topic: topic,
      file_path: filePath,
    };

    try {
      await updateQuestion(id, questionData);
      setSuccess(true);
      setTimeout(() => {
        navigate(-1);
      }, 1200);
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message || 
        err.response?.data || 
        'Failed to save updates.'
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-surface min-h-screen p-8 text-center flex flex-col justify-center items-center">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mb-3"></div>
        <p className="text-on-surface-variant font-medium">Retrieving question record...</p>
      </div>
    );
  }

  return (
    <div className="bg-surface text-on-surface min-h-screen py-8 px-4 md:px-gutter">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-6 animate-fade-in">
          <div>
            <h1 className="text-headline-lg font-bold text-primary mb-1">Edit Question #{id}</h1>
            <p className="text-body-md text-on-surface-variant">Update question details, options, correct answer key, or file attachment</p>
          </div>
          <button
            onClick={() => navigate(-1)}
            className="px-4 py-2 border border-border-subtle rounded-lg text-sm font-bold hover:bg-surface-container transition-colors"
          >
            Back
          </button>
        </div>

        <div className="bg-surface-container-lowest border border-border-subtle rounded-xl p-6 md:p-8 shadow-sm animate-fade-in">
          {success && (
            <div className="p-4 mb-6 bg-completed-success/10 text-completed-success rounded-xl border border-completed-success/30 font-bold flex items-center gap-2">
              <span className="material-symbols-outlined">check_circle</span>
              Question updated successfully! Redirecting...
            </div>
          )}

          {error && (
            <div className="p-4 mb-6 bg-error-container text-on-error-container rounded-xl border border-error/20 font-bold flex items-center gap-2">
              <span className="material-symbols-outlined text-[20px]">warning</span>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-label-md font-bold text-on-surface mb-2">Subject Category</label>
                <input
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full p-3 bg-surface-container rounded-lg border border-border-subtle text-body-md"
                  required
                />
              </div>

              <div>
                <label className="block text-label-md font-bold text-on-surface mb-2">Topic Scope</label>
                <input
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="Topic Name"
                  className="w-full p-3 bg-surface-container rounded-lg border border-border-subtle text-body-md"
                />
              </div>
            </div>

            <div>
              <label className="block text-label-md font-bold text-on-surface mb-2 flex items-center justify-between">
                <span>
                  Question Text {!filePath && <span className="text-error">*</span>}
                </span>
                <span className="text-xs text-on-surface-variant font-normal">
                  {filePath ? '(Optional: Supporting file attached)' : '(Required if no file is attached)'}
                </span>
              </label>
              <textarea
                rows="4"
                value={questionText}
                onChange={(e) => setQuestionText(e.target.value)}
                placeholder="Enter problem statement or question text... (Optional if file is attached)"
                className="w-full p-4 bg-surface-container rounded-lg border border-border-subtle text-body-md font-medium"
              ></textarea>
            </div>

            <div className="p-4 bg-surface-container-low rounded-xl border border-border-subtle">
              <label className="block text-label-md font-bold text-primary mb-1">
                Supporting File Attachment
              </label>
              <input
                type="file"
                accept="image/*,.pdf,.doc,.docx,.txt"
                onChange={handleFileChange}
                className="w-full text-xs text-on-surface-variant file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-primary file:text-white hover:file:opacity-90 cursor-pointer"
              />
              {uploadingFile && <p className="text-xs text-secondary mt-2 animate-pulse">Uploading file...</p>}
              {filePath && <p className="text-xs text-completed-success font-bold mt-2">Current File: {filePath}</p>}
            </div>

            <div>
              <h4 className="font-bold text-title-md text-on-surface mb-3">Answer Options (Exactly 4 - Mandatory)</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant mb-1">Option A <span className="text-error">*</span></label>
                  <input type="text" value={optionA} onChange={(e) => setOptionA(e.target.value)} required className="w-full p-3 bg-surface-container rounded-lg border border-border-subtle" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant mb-1">Option B <span className="text-error">*</span></label>
                  <input type="text" value={optionB} onChange={(e) => setOptionB(e.target.value)} required className="w-full p-3 bg-surface-container rounded-lg border border-border-subtle" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant mb-1">Option C <span className="text-error">*</span></label>
                  <input type="text" value={optionC} onChange={(e) => setOptionC(e.target.value)} required className="w-full p-3 bg-surface-container rounded-lg border border-border-subtle" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant mb-1">Option D <span className="text-error">*</span></label>
                  <input type="text" value={optionD} onChange={(e) => setOptionD(e.target.value)} required className="w-full p-3 bg-surface-container rounded-lg border border-border-subtle" />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-label-md font-bold text-on-surface mb-2">Mark Correct Option <span className="text-error">*</span></label>
              <div className="grid grid-cols-4 gap-3">
                {['A', 'B', 'C', 'D'].map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setCorrectAnswer(key)}
                    className={`py-3 rounded-lg font-bold text-center border transition-all ${
                      correctAnswer === key
                        ? 'bg-primary text-white border-primary shadow-sm'
                        : 'bg-surface-container text-on-surface border-border-subtle'
                    }`}
                  >
                    Option {key}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-6 border-t border-border-subtle flex justify-end">
              <button
                type="submit"
                disabled={saving || uploadingFile}
                className="px-8 py-3 bg-primary text-white font-bold rounded-lg hover:opacity-90 transition-all shadow-md"
              >
                {saving ? 'Saving...' : 'Update Question'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EditQuestion;
