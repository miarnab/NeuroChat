export default function ProgressPanel({ answeredCount, currentIndex, domains, questions }) {
  const total = questions.length;
  const questionPosition = total ? Math.min(currentIndex + 1, total) : 0;
  const progress = total ? Math.round((answeredCount / total) * 100) : 0;

  return (
    <aside className="progress-panel" aria-label="Assessment progress">
      <p className="panel-label">Progress</p>
      <h2 id="assessment-title">Screening questions</h2>
      <div className="progress-readout">
        <span>{questionPosition} of {total}</span>
        <span>{answeredCount} answered</span>
      </div>
      <div className="progress-track" aria-hidden="true">
        <div className="progress-bar" style={{ width: `${progress}%` }} />
      </div>
      <div className="domain-list">
        {[...domains.entries()].map(([domain, entry]) => (
          <div className="domain-pill" key={domain}>
            <span>{domain}</span>
            <strong>
              {entry.answered}/{entry.total}
            </strong>
          </div>
        ))}
      </div>
      <p className="safety-note">
        If you may hurt yourself or someone else, contact emergency services now. In the U.S.,
        call or text 988.
      </p>
    </aside>
  );
}
