import { forwardRef } from "react";
import MatchList from "./MatchList.jsx";
import ScoreList from "./ScoreList.jsx";

const ResultsPanel = forwardRef(function ResultsPanel({ onRestart, result }, ref) {
  return (
    <section ref={ref} className={`result-panel ${result.overall_level}`} aria-live="polite">
      <div className="result-header">
        <p className="panel-label">Result</p>
        <h2>{result.overall_label}</h2>
        <p>{result.disclaimer}</p>
      </div>
      <MatchList matches={result.top_matches || []} />
      <div className="result-grid">
        <div>
          <h3>Scores</h3>
          <ScoreList scores={result.scores || {}} />
        </div>
        <div>
          <h3>Recommended next steps</h3>
          <CleanList items={result.next_steps || []} />
        </div>
      </div>
      <div>
        <h3>Support notes</h3>
        <CleanList items={result.recommendations || []} />
      </div>
      <div className="actions result-actions">
        <button className="button secondary" type="button" onClick={onRestart}>
          Start over
        </button>
        <a className="button link-button" href="#history">
          View history
        </a>
      </div>
    </section>
  );
});

function CleanList({ items }) {
  return (
    <ul className="clean-list">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

export default ResultsPanel;
