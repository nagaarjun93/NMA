import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { addQuestion } from '../../services/adminService';

const TOPIC_PRESETS = {
  'Quantitative Aptitude': [
    'Vedic Math/Simplification',
    'Ratio and Proportion/HCF and LCM',
    'Percentage',
    'Time and Work/Pipes and Cisterns',
    'Time Speed Distance',
    'Problems on Trains/Boats and Streams',
    'Profit and Loss',
    'Ages',
    'Simple Interest',
    'Compound Interest',
    'Permutation and Combination',
    'Probability'
  ],
  'Logical Reasoning': [
    'Alphabet Test/Letter Series',
    'Blood Relation',
    'Coding Decoding',
    'Syllogism',
    'MOT',
    'Seating Arrangement/Puzzle',
    'Direction Test'
  ],
  'Verbal Ability': [
    'Reading Comprehension',
    'Grammar & Synonyms',
    'Vocabulary & Antonyms',
    'Sentence Correction'
  ],
  'Technical Aptitude': [
    'Programming Fundamentals',
    'Data Structures & Algorithms',
    'SQL & Databases',
    'Object-Oriented Programming'
  ]
};

const AddQuestion = () => {
  const [searchParams] = useSearchParams();
  const urlTopic = searchParams.get('topic') || '';
  const urlCategory = searchParams.get('category') || 'Quantitative Aptitude';

  const [questionText, setQuestionText] = useState('');
  const [optionA, setOptionA] = useState('');
  const [optionB, setOptionB] = useState('');
  const [optionC, setOptionC] = useState('');
  const [optionD, setOptionD] = useState('');
  const [correctAnswer, setCorrectAnswer] = useState('A');
  const [category, setCategory] = useState(urlCategory);
  const [topic, setTopic] = useState(urlTopic || 'Vedic Math/Simplification');
  const [customTopic, setCustomTopic] = useState('');
  const [explanation, setExplanation] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const navigate = useNavigate();

  const handleReset = () => {
    setQuestionText('');
    setOptionA('');
    setOptionB('');
    setOptionC('');
    setOptionD('');
    setCorrectAnswer('A');
    setCategory(urlCategory);
    setTopic(urlTopic || 'Vedic Math/Simplification');
    setCustomTopic('');
    setExplanation('');
    setError('');
    setSuccess(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const finalTopic = topic === '__custom__' ? customTopic.trim() : topic;

    if (!questionText.trim()) {
      setError('Question Text is required.');
      return;
    }

    if (!optionA.trim() || !optionB.trim() || !optionC.trim() || !optionD.trim() || !correctAnswer || !category || !finalTopic) {
      setError('Please populate all required fields (All 4 Options A-D and Correct Answer).');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess(false);

    const questionData = {
      question_text: questionText.trim(),
      option_a: optionA.trim(),
      option_b: optionB.trim(),
      option_c: optionC.trim(),
      option_d: optionD.trim(),
      correct_answer: correctAnswer,
      category: category,
      topic: finalTopic,
      explanation: explanation.trim() || null,
      file_path: null,
    };

    try {
      await addQuestion(questionData);
      setSuccess(true);
      setQuestionText('');
      setOptionA('');
      setOptionB('');
      setOptionC('');
      setOptionD('');
      setCorrectAnswer('A');
      setExplanation('');

      setTimeout(() => {
        navigate(`/admin/questions?topic=${encodeURIComponent(finalTopic)}&category=${encodeURIComponent(category)}`);
      }, 1200);
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message || 
        err.response?.data || 
        'An error occurred adding question.'
      );
    } finally {
      setLoading(false);
    }
  };

  const availableTopics = TOPIC_PRESETS[category] || [];

  return (
    <div className="bg-surface text-on-surface min-h-screen py-8 px-4 md:px-gutter">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6 animate-fade-in">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-3 py-1 bg-primary text-white rounded-full text-xs font-bold uppercase tracking-wider">
                Text Question Mode
              </span>
              {urlTopic && (
                <span className="px-3 py-1 bg-surface-container border border-border-subtle text-on-surface rounded-full text-xs font-bold">
                  Topic: {urlTopic}
                </span>
              )}
            </div>
            <h1 className="text-headline-lg font-bold text-primary mb-1">
              Add Question — Text {urlTopic ? `(${urlTopic})` : ''}
            </h1>
            <p className="text-body-md text-on-surface-variant">Create a text-based problem statement with 4 options</p>
          </div>
          <button
            onClick={() => navigate(-1)}
            className="px-4 py-2 border border-border-subtle rounded-lg text-sm font-bold hover:bg-surface-container transition-colors flex items-center gap-1"
          >
            <span className="material-symbols-outlined text-[18px]">arrow_back</span>
            Back to Topic Page
          </button>
        </div>

        <div className="bg-surface-container-lowest border border-border-subtle rounded-xl p-6 md:p-8 shadow-sm animate-fade-in">
          {success && (
            <div className="p-4 mb-6 bg-completed-success/10 text-completed-success rounded-xl border border-completed-success/30 font-bold flex items-center gap-2">
              <span className="material-symbols-outlined">check_circle</span>
              Text Question saved successfully! Returning to topic questions...
            </div>
          )}

          {error && (
            <div className="p-4 mb-6 bg-error-container text-on-error-container rounded-xl border border-error/20 font-bold flex items-center gap-2">
              <span className="material-symbols-outlined text-[20px]">warning</span>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Subject Category & Topic Scope */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-label-md font-bold text-on-surface mb-2">
                  Subject Category <span className="text-error">*</span>
                </label>
                <select
                  value={category}
                  onChange={(e) => {
                    setCategory(e.target.value);
                    const defaultSubTopic = TOPIC_PRESETS[e.target.value]?.[0] || '';
                    setTopic(defaultSubTopic);
                  }}
                  className="w-full p-3 bg-surface-container rounded-lg border border-border-subtle focus:ring-2 focus:ring-primary text-body-md font-medium"
                >
                  <option value="Quantitative Aptitude">Quantitative Aptitude</option>
                  <option value="Logical Reasoning">Logical Reasoning</option>
                  <option value="Verbal Ability">Verbal Ability</option>
                  <option value="Technical Aptitude">Technical Aptitude</option>
                </select>
              </div>

              <div>
                <label className="block text-label-md font-bold text-on-surface mb-2">
                  Topic Scope <span className="text-error">*</span>
                </label>
                <select
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full p-3 bg-surface-container rounded-lg border border-border-subtle focus:ring-2 focus:ring-primary text-body-md font-medium"
                >
                  {availableTopics.map((t, idx) => (
                    <option key={idx} value={t}>{t}</option>
                  ))}
                  {!availableTopics.includes(topic) && topic && topic !== '__custom__' && (
                    <option value={topic}>{topic}</option>
                  )}
                  <option value="__custom__">➕ Custom Topic...</option>
                </select>
              </div>
            </div>

            {topic === '__custom__' && (
              <div>
                <label className="block text-label-md font-bold text-on-surface mb-2">Custom Topic Name</label>
                <input
                  type="text"
                  placeholder="e.g. Permutations with Repetition"
                  value={customTopic}
                  onChange={(e) => setCustomTopic(e.target.value)}
                  required
                  className="w-full p-3 bg-surface-container rounded-lg border border-border-subtle focus:ring-2 focus:ring-primary text-body-md"
                />
              </div>
            )}

            {/* Question Text (Mandatory) */}
            <div>
              <label className="block text-label-md font-bold text-on-surface mb-2">
                Question Text <span className="text-error">*</span>
              </label>
              <textarea
                rows="4"
                placeholder="Enter problem statement or question text..."
                value={questionText}
                onChange={(e) => setQuestionText(e.target.value)}
                required
                className="w-full p-4 bg-surface-container rounded-lg border border-border-subtle focus:ring-2 focus:ring-primary text-body-md font-medium"
              ></textarea>
            </div>

            {/* Exactly 4 Answer Options */}
            <div className="space-y-4 pt-2">
              <h4 className="font-bold text-title-md text-on-surface">Answer Options (Exactly 4 - Mandatory)</h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant mb-1">Option A <span className="text-error">*</span></label>
                  <input
                    type="text"
                    placeholder="Enter Option A"
                    value={optionA}
                    onChange={(e) => setOptionA(e.target.value)}
                    required
                    className="w-full p-3 bg-surface-container rounded-lg border border-border-subtle focus:ring-2 focus:ring-primary text-body-md"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-on-surface-variant mb-1">Option B <span className="text-error">*</span></label>
                  <input
                    type="text"
                    placeholder="Enter Option B"
                    value={optionB}
                    onChange={(e) => setOptionB(e.target.value)}
                    required
                    className="w-full p-3 bg-surface-container rounded-lg border border-border-subtle focus:ring-2 focus:ring-primary text-body-md"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-on-surface-variant mb-1">Option C <span className="text-error">*</span></label>
                  <input
                    type="text"
                    placeholder="Enter Option C"
                    value={optionC}
                    onChange={(e) => setOptionC(e.target.value)}
                    required
                    className="w-full p-3 bg-surface-container rounded-lg border border-border-subtle focus:ring-2 focus:ring-primary text-body-md"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-on-surface-variant mb-1">Option D <span className="text-error">*</span></label>
                  <input
                    type="text"
                    placeholder="Enter Option D"
                    value={optionD}
                    onChange={(e) => setOptionD(e.target.value)}
                    required
                    className="w-full p-3 bg-surface-container rounded-lg border border-border-subtle focus:ring-2 focus:ring-primary text-body-md"
                  />
                </div>
              </div>
            </div>

            {/* Marking Correct Option */}
            <div className="pt-2">
              <label className="block text-label-md font-bold text-on-surface mb-2">
                Correct Answer Option <span className="text-error">*</span>
              </label>
              <div className="grid grid-cols-4 gap-3">
                {['A', 'B', 'C', 'D'].map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setCorrectAnswer(key)}
                    className={`py-3 rounded-lg font-bold text-center transition-all border ${
                      correctAnswer === key
                        ? 'bg-primary text-white border-primary shadow-sm scale-105'
                        : 'bg-surface-container text-on-surface border-border-subtle hover:bg-surface-container-high'
                    }`}
                  >
                    Option {key}
                  </button>
                ))}
              </div>
            </div>

            {/* Explanation (Optional) */}
            <div>
              <label className="block text-label-md font-bold text-on-surface mb-2">
                Explanation <span className="text-on-surface-variant font-normal text-xs">(Optional)</span>
              </label>
              <textarea
                rows="3"
                placeholder="Enter detailed solution or explanation for the correct answer..."
                value={explanation}
                onChange={(e) => setExplanation(e.target.value)}
                className="w-full p-4 bg-surface-container rounded-lg border border-border-subtle focus:ring-2 focus:ring-primary text-body-md font-medium"
              ></textarea>
            </div>

            {/* Submit & Reset Actions */}
            <div className="pt-6 border-t border-border-subtle flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={handleReset}
                disabled={loading}
                className="px-6 py-3.5 border border-border-subtle rounded-lg text-sm font-bold hover:bg-surface-container transition-colors disabled:opacity-50 flex items-center gap-1.5"
              >
                <span className="material-symbols-outlined text-[18px]">restart_alt</span>
                Reset
              </button>

              <button
                type="submit"
                disabled={loading}
                className="px-8 py-3.5 bg-primary text-white font-bold rounded-lg hover:opacity-90 transition-all shadow-md active:scale-[0.98] disabled:opacity-50"
              >
                {loading ? 'Saving Question...' : `Save Question to ${topic || 'Topic'}`}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddQuestion;
