export default function HistorySection({ onClear, records }) {
  return (
    <section id="history" className="history-band" aria-labelledby="history-title">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Saved locally</p>
          <h2 id="history-title">Recent assessments</h2>
        </div>
        <button className="button secondary compact" type="button" onClick={onClear}>
          Clear history
        </button>
      </div>
      <div className="history-list">
        {records.length ? (
          records.map((record) => <HistoryItem key={record.id} record={record} />)
        ) : (
          <p className="empty-state">No assessments saved yet.</p>
        )}
      </div>
    </section>
  );
}

function HistoryItem({ record }) {
  const firstMatch = record.top_matches?.[0];
  const matchText = firstMatch ? firstMatch.label : "No strong pattern";

  return (
    <article className={`history-item ${record.overall_level}`}>
      <div>
        <span>{formatDate(record.created_at)}</span>
        <h3>{record.overall_label}</h3>
        <p>{matchText}</p>
      </div>
      <strong>{record.crisis ? "Safety flag" : record.overall_level}</strong>
    </article>
  );
}

function formatDate(value) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}
