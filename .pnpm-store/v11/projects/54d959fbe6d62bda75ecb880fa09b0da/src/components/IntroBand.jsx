import heroImage from "../../assets/wellness-map.png";

export default function IntroBand({ disclaimer, timeframe }) {
  return (
    <section className="intro-band">
      <div className="intro-copy">
        <p className="eyebrow">Symptom screening</p>
        <h1>Mental health check-in</h1>
        <p className="timeframe">{timeframe}</p>
        {disclaimer ? (
          <div className="notice" role="note">
            {disclaimer}
          </div>
        ) : null}
      </div>
      <img
        className="hero-image"
        src={heroImage}
        alt="A calm wellness dashboard illustration on a tablet"
      />
    </section>
  );
}
