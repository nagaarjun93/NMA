import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { uploadQuestionDocumentFile } from '../../services/adminService';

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

const AddQuestionFile = () => {
  const [searchParams] = useSearchParams();
  const urlTopic = searchParams.get('topic') || '';
  const urlCategory = searchParams.get('category') || 'Quantitative Aptitude';

  const [category, setCategory] = useState(urlCategory);
  const [topic, setTopic] = useState(urlTopic || 'Vedic Math/Simplification');
  const [customTopic, setCustomTopic] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const navigate = useNavigate();

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setError('');
      setSuccessMsg('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const finalTopic = topic === '__custom__' ? customTopic.trim() : topic;

    if (!selectedFile) {
      setError('Please select a question document file to upload.');
      return;
    }

    if (!category || !finalTopic) {
      setError('Please select a Subject Category and Topic.');
      return;
    }

    setLoading(true);
    setError('');
    setSuccessMsg('');

    try {
      const result = await uploadQuestionDocumentFile(selectedFile, category, finalTopic);
      setSuccessMsg(result.message || `Successfully imported ${result.count || ''} question(s) from document!`);
      setSelectedFile(null);
      
      setTimeout(() => {
        navigate(`/admin/questions?topic=${encodeURIComponent(finalTopic)}&category=${encodeURIComponent(category)}`);
      }, 1500);
    } catch (err) {
      console.error(err);
      const detailMsg = err.response?.data?.message || err.response?.data || err.message || 'Error processing question file.';
      setError(detailMsg);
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
              <span className="px-3 py-1 bg-secondary text-white rounded-full text-xs font-bold uppercase tracking-wider">
                File Upload Mode
              </span>
              {urlTopic && (
                <span className="px-3 py-1 bg-surface-container border border-border-subtle text-on-surface rounded-full text-xs font-bold">
                  Topic: {urlTopic}
                </span>
              )}
            </div>
            <h1 className="text-headline-lg font-bold text-primary mb-1">
              Add Question — File Upload {urlTopic ? `(${urlTopic})` : ''}
            </h1>
            <p className="text-body-md text-on-surface-variant">Upload a supporting document (PDF, DOC, DOCX, Image) containing questions to parse and import into the database</p>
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
          {successMsg && (
            <div className="p-4 mb-6 bg-completed-success/10 text-completed-success rounded-xl border border-completed-success/30 font-bold flex items-center gap-2">
              <span className="material-symbols-outlined">check_circle</span>
              {successMsg} Returning to topic questions...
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

            {/* Supporting File Attachment */}
            <div className="p-5 bg-surface-container-low rounded-xl border border-secondary/30">
              <label className="block text-label-md font-bold text-secondary mb-2 flex items-center gap-2">
                <span className="material-symbols-outlined text-[22px]">upload_file</span>
                Upload Question File (PDF / DOC / DOCX / Image) <span className="text-error">*</span>
              </label>
              <p className="text-xs text-on-surface-variant mb-3">
                Select a document (PDF, DOC, DOCX) or image file containing the question.
              </p>
              <input
                type="file"
                accept="image/*,.pdf,.doc,.docx,.txt"
                onChange={handleFileChange}
                required
                className="w-full text-xs text-on-surface-variant file:mr-4 file:py-2.5 file:px-5 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-secondary file:text-white hover:file:opacity-90 cursor-pointer"
              />
              {selectedFile && (
                <div className="mt-3 p-3 bg-secondary/10 rounded-lg border border-secondary/30 flex items-center gap-2">
                  <span className="material-symbols-outlined text-secondary text-[18px]">description</span>
                  <span className="text-xs text-secondary font-bold">Selected file: {selectedFile.name} ({(selectedFile.size / 1024).toFixed(1)} KB)</span>
                </div>
              )}
            </div>

            {/* Document Format Guidelines */}
            <div className="p-4 bg-surface-container rounded-lg border border-border-subtle text-xs space-y-2">
              <h5 className="font-bold text-on-surface flex items-center gap-1.5">
                <span className="material-symbols-outlined text-primary text-[18px]">info</span>
                Required Document Format:
              </h5>
              <div className="font-mono bg-surface-container-lowest p-3 rounded-md border border-border-subtle text-on-surface-variant leading-relaxed overflow-x-auto">
                <pre>{`Question:
What is 25 × 12?

Option A:
250

Option B:
300

Option C:
350

Option D:
400

Answer:
Option B

Explanation:
25 × 12 = 300.
-----------------------------------
(Separate multiple questions with dashed lines)`}</pre>
              </div>
            </div>

            {/* Submit Action */}
            <div className="pt-6 border-t border-border-subtle flex justify-end">
              <button
                type="submit"
                disabled={loading || !selectedFile}
                className="px-8 py-3.5 bg-secondary text-white font-bold rounded-lg hover:opacity-90 transition-all shadow-md active:scale-[0.98] disabled:opacity-50 flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-[20px]">cloud_upload</span>
                {loading ? 'Parsing & Saving Document...' : 'Upload & Save'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddQuestionFile;
