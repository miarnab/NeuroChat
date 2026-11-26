import questionnaire from "./data/questionnaire.json" with { type: "json" };

const questionIds = new Set(questionnaire.questions.map(({ id }) => id));

const dimensions = {
  depression: { ids: ["interest", "low_mood", "sleep", "energy", "appetite", "self_worth", "focus", "movement", "self_harm"], max: 27, severity: phqSeverity },
  anxiety: { ids: ["nervous", "worry_control", "worry_many", "relax", "restless", "irritable", "dread"], max: 21, severity: gadSeverity },
  stress: { ids: ["overwhelmed", "burnout", "sleep", "functioning"], max: 12, severity: percentSeverity },
  trauma: { ids: ["intrusions", "avoidance", "hypervigilance", "functioning"], max: 12, severity: percentSeverity },
  mood_elevation: { ids: ["elevated_energy", "less_sleep", "impulsive", "functioning"], max: 12, severity: flagSeverity },
  reality_testing: { ids: ["unusual_perceptions", "functioning"], max: 6, severity: flagSeverity },
  substance: { ids: ["substances", "functioning"], max: 6, severity: flagSeverity },
  eating: { ids: ["eating_body", "functioning"], max: 6, severity: flagSeverity },
};

const categoryMeta = {
  depression: ["Depression symptoms", "Low mood, loss of interest, fatigue, sleep or appetite shifts, and self-critical thoughts are clustering together."],
  anxiety: ["Anxiety symptoms", "Worry, tension, restlessness, irritability, and fear signals are clustering together."],
  stress: ["Stress or burnout strain", "Pressure, emotional drain, sleep disruption, and life interference are prominent."],
  trauma: ["Trauma-related symptoms", "Intrusions, avoidance, and feeling on guard may be linked to a difficult or threatening event."],
  mood_elevation: ["Mood elevation warning signs", "Unusually high energy, reduced need for sleep, or risky impulsivity can deserve prompt professional review."],
  reality_testing: ["Reality-testing concerns", "Unshared perceptions or beliefs can be distressing and are worth discussing with a clinician soon."],
  substance: ["Substance use concerns", "Alcohol, drug, or medication use may be becoming difficult to control or tied to coping."],
  eating: ["Eating or body image concerns", "Eating, weight, exercise, or body image concerns may be taking up significant mental space."],
};

export function getQuestionnaire() {
  return questionnaire;
}

export function analyzeAnswers(answers) {
  if (!Array.isArray(answers)) throw new Error("Answers must be a list.");
  const values = {};
  for (const answer of answers) {
    const { question_id: id, value } = answer ?? {};
    if (!questionIds.has(id)) throw new Error(`Unknown question id: ${id}`);
    if (!Number.isInteger(value) || value < 0 || value > 3) throw new Error(`Answer for ${id} must be between 0 and 3`);
    values[id] = value;
  }
  const missing = [...questionIds].filter((id) => !Object.hasOwn(values, id));
  if (missing.length) throw new Error(`Missing answers for: ${missing.join(", ")}`);

  const scores = Object.fromEntries(Object.entries(dimensions).map(([key, { ids, max, severity }]) => {
    const score = ids.reduce((sum, id) => sum + values[id], 0);
    const [level, weight] = severity(score, max);
    return [key, { score, max_score: max, severity: level, confidence: Number((score / max).toFixed(3)), weight }];
  }));

  if (values.elevated_energy >= 2 && (values.less_sleep >= 2 || values.impulsive >= 2)) {
    scores.mood_elevation.severity = "high";
    scores.mood_elevation.weight = Math.max(scores.mood_elevation.weight, 3);
  }
  if (values.unusual_perceptions >= 2) {
    scores.reality_testing.severity = "high";
    scores.reality_testing.weight = Math.max(scores.reality_testing.weight, 3);
  }
  if (values.substances >= 2) {
    scores.substance.severity = "elevated";
    scores.substance.weight = Math.max(scores.substance.weight, 2);
  }
  if (values.eating_body >= 2) {
    scores.eating.severity = "elevated";
    scores.eating.weight = Math.max(scores.eating.weight, 2);
  }

  const crisis = values.self_harm > 0;
  const maxWeight = Math.max(...Object.values(scores).map(({ weight }) => weight));
  const [overallLevel, overallLabel] = crisis ? ["urgent", "Immediate support recommended"]
    : maxWeight >= 4 ? ["high", "High symptom load"]
      : maxWeight >= 3 ? ["elevated", "Elevated concern"]
        : maxWeight >= 2 ? ["moderate", "Moderate concern"]
          : maxWeight >= 1 ? ["mild", "Mild signals"] : ["low", "Low current signal"];

  const topMatches = Object.entries(scores)
    .filter(([, score]) => score.weight > 0)
    .map(([key, score]) => ({ key, label: categoryMeta[key][0], severity: score.severity, score: score.score, max_score: score.max_score, confidence: score.confidence, explanation: categoryMeta[key][1] }))
    .sort((a, b) => b.confidence - a.confidence || b.score - a.score).slice(0, 4);

  const recommendations = [];
  if (crisis) recommendations.push("Because self-harm thoughts were reported, contact a trusted person now. In the U.S. you can call or text 988; if there is immediate danger, call emergency services.");
  recommendations.push(["high", "elevated", "urgent"].includes(overallLevel)
    ? "Consider booking an appointment with a licensed mental health professional and bringing these results as a starting point."
    : ["moderate", "mild"].includes(overallLevel)
      ? "Track symptoms for the next 1 to 2 weeks and consider reaching out to a counselor, primary care clinician, or trusted support person."
      : "No strong symptom cluster was detected from these answers. Keep monitoring if your situation changes.");
  if (scores.anxiety.weight >= 2) recommendations.push("For anxiety signals, try a short grounding exercise and reduce avoidant behaviors where safe; seek care if worry is disrupting life.");
  if (scores.depression.weight >= 2) recommendations.push("For depression signals, prioritize sleep rhythm, small daily activity, and social contact while arranging professional support.");
  if (scores.trauma.weight >= 2) recommendations.push("For trauma-related signals, avoid forcing exposure alone; trauma-informed therapy can help you work safely with reminders.");
  if (scores.mood_elevation.weight >= 3 || scores.reality_testing.weight >= 3) recommendations.push("Mood elevation or reality-testing concerns deserve prompt clinical review, especially if sleep is reduced or behavior feels hard to control.");
  if (values.substances >= 2) recommendations.push("If substance use feels hard to control, consider specialized support; avoid abruptly stopping alcohol or sedatives without medical advice.");

  let nextSteps;
  if (crisis) nextSteps = ["Move away from anything you could use to hurt yourself.", "Call or text 988 in the U.S., or contact local emergency services if you may act on these thoughts.", "Tell one trusted person what is happening and stay near support."];
  else if (["high", "elevated"].includes(overallLevel)) nextSteps = ["Schedule a professional evaluation within the next few days.", "Share the top symptom matches and scores with a clinician.", "Repeat the screening after support begins to track change."];
  else if (["moderate", "mild"].includes(overallLevel)) nextSteps = ["Save or note the result and repeat the check-in soon.", "Choose one supportive action today: sleep routine, movement, food, connection, or reducing one stressor.", "Reach out sooner if symptoms intensify or functioning drops."];
  else nextSteps = ["Use this as a baseline.", "Repeat the screening if sleep, mood, worry, safety, or functioning changes.", "Reach out for help at any time if distress becomes hard to manage."];

  return { created_at: new Date().toISOString(), overall_level: overallLevel, overall_label: overallLabel, crisis, disclaimer: questionnaire.disclaimer, scores, top_matches: topMatches, recommendations, next_steps: nextSteps };
}

function phqSeverity(score) {
  if (score >= 20) return ["severe", 4];
  if (score >= 15) return ["moderately severe", 3];
  if (score >= 10) return ["moderate", 2];
  if (score >= 5) return ["mild", 1];
  return ["minimal", 0];
}
function gadSeverity(score) {
  if (score >= 15) return ["severe", 4];
  if (score >= 10) return ["moderate", 2];
  if (score >= 5) return ["mild", 1];
  return ["minimal", 0];
}
function percentSeverity(score, max) {
  const ratio = score / max;
  if (ratio >= 0.72) return ["high", 3];
  if (ratio >= 0.48) return ["moderate", 2];
  if (ratio >= 0.25) return ["mild", 1];
  return ["low", 0];
}
function flagSeverity(score, max) {
  const ratio = score / max;
  if (ratio >= 0.5) return ["high", 3];
  if (ratio >= 0.34) return ["elevated", 2];
  if (score > 0) return ["some signs", 1];
  return ["not indicated", 0];
}
