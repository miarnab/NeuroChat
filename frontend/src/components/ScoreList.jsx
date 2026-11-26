import { scoreLabels } from "../constants.js";

export default function ScoreList({ scores }) {
  return (
    <div className="score-list">
      {Object.entries(scores).map(([key, score]) => {
        const width = score.max_score ? Math.round((score.score / score.max_score) * 100) : 0;

        return (
          <div className="score-row" key={key}>
            <div className="score-row-header">
              <span>{scoreLabels[key] || key}</span>
              <strong>{score.severity}</strong>
            </div>
            <div className="mini-track" aria-hidden="true">
              <div className="mini-bar" style={{ width: `${width}%` }} />
            </div>
            <small>
              {score.score} of {score.max_score}
            </small>
          </div>
        );
      })}
    </div>
  );
}
