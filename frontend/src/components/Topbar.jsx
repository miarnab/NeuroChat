export default function Topbar() {
  return (
    <header className="topbar">
      <a className="brand" href="#assessment" aria-label="NeuroChat home">
        <span className="brand-mark" aria-hidden="true">
          N
        </span>
        <span>NeuroChat</span>
      </a>
      <nav className="nav-links" aria-label="Primary navigation">
        <a href="#assessment">Assessment</a>
        <a href="#history">History</a>
        <a href="https://988lifeline.org/" target="_blank" rel="noreferrer">
          988 help
        </a>
      </nav>
    </header>
  );
}
