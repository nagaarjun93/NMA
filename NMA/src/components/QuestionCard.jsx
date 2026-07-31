import React from 'react';

const QuestionCard = ({ question, selectedAnswer, onAnswerSelect, questionNumber }) => {
  const options = [
    { key: 'A', value: question.option_a },
    { key: 'B', value: question.option_b },
    { key: 'C', value: question.option_c },
    { key: 'D', value: question.option_d },
  ];

  return (
    <div className="card shadow-sm mb-4 border-0 rounded-4">
      <div className="card-body p-4">
        <div className="d-flex align-items-start mb-3">
          <span className="badge bg-primary me-3 px-3 py-2 fs-6 rounded-pill" style={{ backgroundColor: '#2f3b96' }}>
            Question {questionNumber}
          </span>
          <h5 className="card-title mb-0 fw-semibold text-dark lh-base" style={{ paddingTop: '2px' }}>
            {question.question_text}
          </h5>
        </div>
        
        <div className="options-list mt-4">
          {options.map((option) => {
            const isSelected = selectedAnswer === option.key;
            return (
              <div
                key={option.key}
                onClick={() => onAnswerSelect(question.id, option.key)}
                className={`d-flex align-items-center p-3 mb-2 rounded-3 border option-item ${
                  isSelected
                    ? 'border-primary bg-primary bg-opacity-10 text-primary fw-semibold'
                    : 'border-light-subtle bg-white text-secondary'
                }`}
                style={{ cursor: 'pointer', transition: 'all 0.15s ease-in-out' }}
              >
                <div className="form-check w-100 d-flex align-items-center mb-0">
                  <input
                    className="form-check-input me-3"
                    type="radio"
                    name={`question-${question.id}`}
                    id={`q-${question.id}-opt-${option.key}`}
                    checked={isSelected}
                    onChange={() => onAnswerSelect(question.id, option.key)}
                    style={{ cursor: 'pointer' }}
                  />
                  <label
                    className="form-check-label w-100 text-start"
                    htmlFor={`q-${question.id}-opt-${option.key}`}
                    style={{ cursor: 'pointer' }}
                  >
                    <span className="fw-bold me-2 text-dark">{option.key}.</span> {option.value}
                  </label>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default QuestionCard;
