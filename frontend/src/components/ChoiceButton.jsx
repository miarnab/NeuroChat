export default function ChoiceButton({ onClick, option, selected }) {
  return (
    <button
      className={`choice ${selected ? "selected" : ""}`}
      type="button"
      aria-pressed={selected}
      onClick={onClick}
    >
      <span>{option.label}</span>
      <small>{option.detail}</small>
    </button>
  );
}
