import { forwardRef } from "react";
import ChoiceButton from "./ChoiceButton.jsx";

const AssessmentPanel = forwardRef(function AssessmentPanel(
  {
    answers,
    currentIndex,
    isLastQuestion,
    message,
    onBack,
    onNext,
    onSelectAnswer,
    onSubmit,
    options,
    question,
    questionCount,
    submitting,
  },
  ref,
) {
  if (!question) {
    return (
      <section ref={ref} className="question-panel" aria-live="polite">
        <p className="panel-label">Unavailable</p>
        <h2>No questions were returned by the API.</h2>
        {message ? (
          <p className="form-message" role="status">
            {message}
          </p>
        ) : null}
      </section>
    );
  }

  return (
    <section ref={ref} className="question-panel" aria-live="polite">
      <div className="question-topline">
        <span>{question.domain}</span>
        <span>Question {currentIndex + 1}</span>
      </div>
      <h2 className="question-title">{question.text}</h2>
      <p className="question-helper">{question.helper}</p>
      <div className="options" role="group" aria-label="Answer options">
        {options.map((option) => (
          <ChoiceButton
            key={option.value}
            option={option}
            selected={answers[question.id] === option.value}
            onClick={() => onSelectAnswer(question.id, option.value)}
          />
        ))}
      </div>
      <div className="actions">
        <button
          className="button secondary"
          type="button"
          disabled={currentIndex === 0}
          onClick={onBack}
        >
          Back
        </button>
        {isLastQuestion ? (
          <button className="button primary" type="button" disabled={submitting} onClick={onSubmit}>
            {submitting ? "Scoring..." : "See results"}
          </button>
        ) : (
          <button className="button primary" type="button" onClick={onNext}>
            Next
          </button>
        )}
      </div>
      <p className="form-message" role="status">
        {message}
      </p>
      <span className="sr-only">
        {currentIndex + 1} of {questionCount}
      </span>
    </section>
  );
});

export default AssessmentPanel;
