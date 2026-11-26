export default function MatchList({ matches }) {
  if (!matches.length) {
    return (
      <p className="empty-state">No strong symptom pattern was detected from these answers.</p>
    );
  }

  return (
    <div className="match-list">
      {matches.map((match) => (
        <article className="match-item" key={match.label}>
          <div>
            <span className="severity">{match.severity}</span>
            <h3>{match.label}</h3>
            <p>{match.explanation}</p>
          </div>
          <div className="score-badge">
            <strong>{match.score}</strong>
            <span>of {match.max_score}</span>
          </div>
        </article>
      ))}
    </div>
  );
}
