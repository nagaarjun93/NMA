import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { getQuestions } from '../../services/examService';
import { getFileUrl } from '../../services/api';


const TopicQuestionsView = () => {
  const [searchParams] = useSearchParams();
  const topicName = searchParams.get('topic') || '';
  const categoryName = searchParams.get('category') || '';
  const displayTitle = topicName || categoryName || 'Topic Questions';

  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const navigate = useNavigate();

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        setLoading(true);
        setError('');
        const data = await getQuestions(categoryName, topicName);
        setQuestions(data || []);
      } catch (err) {
        console.error(err);
        setError(
          err.response?.data?.message ||
          'Failed to load topic questions.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchQuestions();
  }, [categoryName, topicName]);

  return (
    <div className="bg-surface text-on-surface min-h-screen py-8 px-4 md:px-gutter animate-fade-in">
      <div className="max-w-4xl mx-auto">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-border-subtle">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-3 py-1 bg-primary/10 text-primary rounded-full text-xs font-bold uppercase tracking-wider">
                Topic Study View
              </span>
              {categoryName && (
                <span className="px-3 py-1 bg-surface-container text-on-surface-variant rounded-full text-xs font-bold">
                  {categoryName}
                </span>
              )}
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold text-primary">
              {displayTitle}
            </h1>
            <p className="text-body-md text-on-surface-variant mt-1">
              Read-only list of questions and choices for {displayTitle}.
            </p>
          </div>

          <Link
            to="/"
            className="px-5 py-2.5 bg-surface-container border border-border-subtle rounded-xl text-sm font-bold text-on-surface hover:bg-surface-container-high transition-colors flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-[18px]">arrow_back</span>
            Back to Topics
          </Link>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="py-16 text-center">
            <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-on-surface-variant font-medium animate-pulse">Loading questions for {displayTitle}...</p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="p-6 bg-error-container text-on-error-container rounded-xl border border-error/20 text-center">
            <span className="material-symbols-outlined text-[40px] text-error mb-2">error</span>
            <p className="font-bold mb-4">{error}</p>
            <Link to="/" className="px-6 py-2.5 bg-primary text-white font-bold rounded-lg text-sm">
              Return to Home
            </Link>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && questions.length === 0 && (
          <div className="py-16 text-center bg-surface-container-lowest rounded-xl border border-border-subtle p-8">
            <span className="material-symbols-outlined text-[48px] text-outline mb-2">find_in_page</span>
            <h3 className="text-title-md font-bold text-on-surface mb-2">No Questions Found</h3>
            <p className="text-body-md text-on-surface-variant mb-6">
              No questions are currently available under topic: "{displayTitle}".
            </p>
            <Link to="/" className="px-6 py-2.5 bg-primary text-white font-bold rounded-lg text-sm">
              Browse Other Topics
            </Link>
          </div>
        )}

        {/* Read-Only Questions List */}
        {!loading && !error && questions.length > 0 && (
          <div className="space-y-8">
            <div className="flex items-center justify-between text-sm text-on-surface-variant font-bold">
              <span>Showing {questions.length} Question(s)</span>
              <span className="text-xs bg-surface-container px-3 py-1 rounded-full border border-border-subtle">
                Read-Only View Mode
              </span>
            </div>

            {questions.map((q, idx) => {
              const qText = q.question_text || q.questionText;
              const optA = q.option_a || q.optionA;
              const optB = q.option_b || q.optionB;
              const optC = q.option_c || q.optionC;
              const optD = q.option_d || q.optionD;
              const filePath = q.file_path || q.filePath;
              const isImage = filePath && /\.(png|jpe?g|gif|webp|svg)$/i.test(filePath);

              return (
                <div
                  key={q.id || idx}
                  className="bg-surface-container-lowest border border-border-subtle rounded-xl p-6 md:p-8 shadow-sm transition-all hover:border-primary/50"
                >
                  <div className="flex items-center justify-between mb-4">
                    <span className="px-3 py-1 bg-primary text-white rounded-lg text-xs font-bold">
                      Question {idx + 1}
                    </span>
                    <span className="text-xs text-on-surface-variant font-medium">
                      ID: #{q.id}
                    </span>
                  </div>

                  <h3 className="text-title-md md:text-lg font-semibold text-on-surface mb-4 leading-relaxed">
                    {qText}
                  </h3>

                  {/* Supporting File Preview if attached */}
                  {filePath && (
                    <div className="mb-6 p-4 bg-surface-container rounded-xl border border-border-subtle">
                      {isImage ? (
                        <div className="max-w-md">
                          <p className="text-xs font-bold text-primary mb-2 flex items-center gap-1">
                            <span className="material-symbols-outlined text-[16px]">image</span> Attached Image / Diagram:
                          </p>
                          <img
                            src={getFileUrl(filePath)}
                            alt="Supporting diagram"
                            className="max-h-64 rounded-lg object-contain border border-border-subtle"
                          />
                        </div>
                      ) : (
                        <div className="flex items-center gap-3">
                          <span className="material-symbols-outlined text-[28px] text-primary">description</span>
                          <div>
                            <p className="text-xs font-bold text-on-surface">Supporting Document</p>
                            <a
                              href={getFileUrl(filePath)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs text-secondary font-bold underline hover:opacity-80"
                            >
                              View Attached File ({filePath.split('/').pop()})
                            </a>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Options (Read-Only) */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4">
                    {[
                      { key: 'A', text: optA },
                      { key: 'B', text: optB },
                      { key: 'C', text: optC },
                      { key: 'D', text: optD },
                    ].map((opt) => (
                      <div
                        key={opt.key}
                        className="p-4 bg-surface-container border border-border-subtle rounded-xl flex items-center gap-3"
                      >
                        <div className="w-8 h-8 rounded-lg bg-white border border-border-subtle text-primary font-bold flex items-center justify-center text-sm shadow-xs">
                          {opt.key}
                        </div>
                        <span className="text-body-md text-on-surface font-medium flex-1">
                          {opt.text}
                        </span>
                      </div>
                    ))}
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

export default TopicQuestionsView;
