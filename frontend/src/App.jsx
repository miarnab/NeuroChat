import { useEffect, useMemo, useRef, useState } from "react";
import {
  deleteHistory,
  fetchHistory,
  fetchQuestionnaire,
  scoreAssessment,
} from "./api.js";
import AssessmentPanel from "./components/AssessmentPanel.jsx";
import HistorySection from "./components/HistorySection.jsx";
import IntroBand from "./components/IntroBand.jsx";
import ProgressPanel from "./components/ProgressPanel.jsx";
import ResultsPanel from "./components/ResultsPanel.jsx";
import Topbar from "./components/Topbar.jsx";

function hasAnswer(answers, questionId) {
  return Object.prototype.hasOwnProperty.call(answers, questionId);
}

export default function App() {
  const [questions, setQuestions] = useState([]);
  const [options, setOptions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [questionnaireMeta, setQuestionnaireMeta] = useState({
    timeframe: "Loading questionnaire...",
    disclaimer: "",
  });
  const [history, setHistory] = useState([]);
  const [result, setResult] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const resultRef = useRef(null);
  const questionRef = useRef(null);

  const currentQuestion = questions[currentIndex] || null;
  const answeredCount = Object.keys(answers).length;
  const isLastQuestion = currentIndex === questions.length - 1;

  const domains = useMemo(() => {
    return questions.reduce((domainMap, question) => {
      const entry = domainMap.get(question.domain) || { total: 0, answered: 0 };
      entry.total += 1;

      if (hasAnswer(answers, question.id)) {
        entry.answered += 1;
      }

      domainMap.set(question.domain, entry);
      return domainMap;
    }, new Map());
  }, [answers, questions]);

  async function loadHistory() {
    const data = await fetchHistory();
    setHistory(data.records || []);
  }

  useEffect(() => {
    let isMounted = true;

    async function loadInitialData() {
      try {
        const questionnaire = await fetchQuestionnaire();

        if (!isMounted) {
          return;
        }

        setQuestions(questionnaire.questions || []);
        setOptions(questionnaire.options || []);
        setQuestionnaireMeta({
          timeframe: questionnaire.timeframe || "",
          disclaimer: questionnaire.disclaimer || "",
        });

        const historyData = await fetchHistory();

        if (isMounted) {
          setHistory(historyData.records || []);
        }
      } catch (error) {
        if (isMounted) {
          setMessage(error.message || "Something went wrong loading the app.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadInitialData();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (result) {
      resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [result]);

  function selectAnswer(questionId, value) {
    setAnswers((currentAnswers) => ({
      ...currentAnswers,
      [questionId]: value,
    }));
    setMessage("");
  }

  function goBack() {
    setCurrentIndex((index) => Math.max(0, index - 1));
    setMessage("");
  }

  function goNext() {
    if (!currentQuestion || !hasAnswer(answers, currentQuestion.id)) {
      setMessage("Choose an answer to continue.");
      return;
    }

    setCurrentIndex((index) => Math.min(questions.length - 1, index + 1));
    setMessage("");
  }

  async function submitAssessment() {
    const missingIndex = questions.findIndex((question) => !hasAnswer(answers, question.id));

    if (missingIndex !== -1) {
      setCurrentIndex(missingIndex);
      setMessage("Please answer every question before seeing results.");
      return;
    }

    setSubmitting(true);
    setMessage("Scoring your answers...");

    try {
      const payload = questions.map((question) => ({
        question_id: question.id,
        value: answers[question.id],
      }));
      const scoredResult = await scoreAssessment(payload);
      setResult(scoredResult);
      await loadHistory();
      setMessage("");
    } catch (error) {
      setMessage(error.message || "The assessment could not be scored.");
    } finally {
      setSubmitting(false);
    }
  }

  function restartAssessment() {
    setAnswers({});
    setCurrentIndex(0);
    setResult(null);
    setMessage("");
    window.setTimeout(() => {
      questionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 0);
  }

  async function clearHistory() {
    const confirmed = window.confirm("Clear saved assessment history from this device?");

    if (!confirmed) {
      return;
    }

    try {
      await deleteHistory();
      await loadHistory();
    } catch (error) {
      setMessage(error.message || "History could not be cleared.");
    }
  }

  return (
    <>
      <Topbar />
      <main>
        <IntroBand
          disclaimer={questionnaireMeta.disclaimer}
          timeframe={questionnaireMeta.timeframe}
        />

        <section id="assessment" className="assessment-layout" aria-labelledby="assessment-title">
          <ProgressPanel
            answeredCount={answeredCount}
            currentIndex={currentIndex}
            domains={domains}
            questions={questions}
          />

          {loading ? (
            <section className="question-panel loading-panel" aria-live="polite">
              <p className="panel-label">Loading</p>
              <h2>Preparing your questions...</h2>
            </section>
          ) : result ? (
            <ResultsPanel ref={resultRef} result={result} onRestart={restartAssessment} />
          ) : (
            <AssessmentPanel
              ref={questionRef}
              answers={answers}
              currentIndex={currentIndex}
              isLastQuestion={isLastQuestion}
              message={message}
              onBack={goBack}
              onNext={goNext}
              onSelectAnswer={selectAnswer}
              onSubmit={submitAssessment}
              options={options}
              question={currentQuestion}
              questionCount={questions.length}
              submitting={submitting}
            />
          )}
        </section>

        <HistorySection records={history} onClear={clearHistory} />
      </main>
    </>
  );
}
