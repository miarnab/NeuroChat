from datetime import datetime, timezone
from typing import Dict, Iterable, List, Tuple


DISCLAIMER = (
    "This is a symptom screening tool, not a diagnosis. It can highlight patterns "
    "worth discussing with a licensed mental health professional."
)

OPTIONS = [
    {
        "value": 0,
        "label": "Not at all",
        "detail": "This has not been present recently.",
    },
    {
        "value": 1,
        "label": "Several days",
        "detail": "This has shown up occasionally.",
    },
    {
        "value": 2,
        "label": "More than half the days",
        "detail": "This has been present often.",
    },
    {
        "value": 3,
        "label": "Nearly every day",
        "detail": "This has been present almost daily.",
    },
]

QUESTIONS = [
    {
        "id": "interest",
        "text": "Little interest or pleasure in doing things",
        "helper": "Consider work, study, relationships, hobbies, and daily routines.",
        "domain": "Depression",
    },
    {
        "id": "low_mood",
        "text": "Feeling down, depressed, or hopeless",
        "helper": "Include sadness, emptiness, discouragement, or feeling emotionally flat.",
        "domain": "Depression",
    },
    {
        "id": "sleep",
        "text": "Trouble falling or staying asleep, or sleeping too much",
        "helper": "Think about both insomnia and oversleeping.",
        "domain": "Depression",
    },
    {
        "id": "energy",
        "text": "Feeling tired or having little energy",
        "helper": "Include fatigue that makes ordinary tasks harder.",
        "domain": "Depression",
    },
    {
        "id": "appetite",
        "text": "Poor appetite or overeating",
        "helper": "Notice changes in appetite, cravings, or eating patterns.",
        "domain": "Depression",
    },
    {
        "id": "self_worth",
        "text": "Feeling bad about yourself, or that you have let yourself or others down",
        "helper": "Include guilt, shame, or harsh self-criticism.",
        "domain": "Depression",
    },
    {
        "id": "focus",
        "text": "Trouble concentrating on things",
        "helper": "Examples include reading, work, study, or following conversations.",
        "domain": "Depression",
    },
    {
        "id": "movement",
        "text": "Moving or speaking so slowly others could notice, or being unusually fidgety",
        "helper": "Think about visible slowing down or restlessness.",
        "domain": "Depression",
    },
    {
        "id": "self_harm",
        "text": "Thoughts that you would be better off dead or of hurting yourself",
        "helper": "Any amount of this deserves support from a real person.",
        "domain": "Safety",
    },
    {
        "id": "nervous",
        "text": "Feeling nervous, anxious, or on edge",
        "helper": "Include physical tension, dread, or being keyed up.",
        "domain": "Anxiety",
    },
    {
        "id": "worry_control",
        "text": "Not being able to stop or control worrying",
        "helper": "Notice whether worries keep going even when you try to pause them.",
        "domain": "Anxiety",
    },
    {
        "id": "worry_many",
        "text": "Worrying too much about different things",
        "helper": "Include work, school, health, finances, family, or the future.",
        "domain": "Anxiety",
    },
    {
        "id": "relax",
        "text": "Trouble relaxing",
        "helper": "Think about whether your body or mind has difficulty settling.",
        "domain": "Anxiety",
    },
    {
        "id": "restless",
        "text": "Being so restless that it is hard to sit still",
        "helper": "Include pacing, agitation, or needing to keep moving.",
        "domain": "Anxiety",
    },
    {
        "id": "irritable",
        "text": "Becoming easily annoyed or irritable",
        "helper": "Notice if small things trigger a stronger reaction than usual.",
        "domain": "Anxiety",
    },
    {
        "id": "dread",
        "text": "Feeling afraid as if something awful might happen",
        "helper": "Include a sense of threat even when nothing specific is happening.",
        "domain": "Anxiety",
    },
    {
        "id": "overwhelmed",
        "text": "Feeling overwhelmed by responsibilities or pressure",
        "helper": "Think about stress load, deadlines, caregiving, or conflict.",
        "domain": "Stress",
    },
    {
        "id": "burnout",
        "text": "Feeling emotionally drained, detached, or burned out",
        "helper": "Include feeling numb, cynical, or unable to recover after rest.",
        "domain": "Stress",
    },
    {
        "id": "intrusions",
        "text": "Unwanted memories, nightmares, or flashbacks related to a difficult event",
        "helper": "This can include body reactions when reminded of what happened.",
        "domain": "Trauma",
    },
    {
        "id": "avoidance",
        "text": "Avoiding reminders, places, people, or feelings linked to a difficult event",
        "helper": "Notice whether avoidance is shrinking your life or choices.",
        "domain": "Trauma",
    },
    {
        "id": "hypervigilance",
        "text": "Feeling on guard, easily startled, or unsafe even in ordinary situations",
        "helper": "Include scanning for danger or difficulty feeling calm.",
        "domain": "Trauma",
    },
    {
        "id": "elevated_energy",
        "text": "Periods of unusually elevated or irritable mood with much more energy than usual",
        "helper": "Think about changes that others might notice as not like your usual self.",
        "domain": "Mood elevation",
    },
    {
        "id": "less_sleep",
        "text": "Needing much less sleep than usual but still feeling energetic",
        "helper": "This is different from insomnia where you feel tired and want sleep.",
        "domain": "Mood elevation",
    },
    {
        "id": "impulsive",
        "text": "Doing unusually risky or impulsive things that could cause harm",
        "helper": "Examples include spending, driving, sex, substances, or conflict.",
        "domain": "Mood elevation",
    },
    {
        "id": "unusual_perceptions",
        "text": "Hearing, seeing, or strongly believing things others do not seem to share",
        "helper": "Include experiences that feel confusing, frightening, or hard to reality-check.",
        "domain": "Reality testing",
    },
    {
        "id": "substances",
        "text": "Using alcohol, drugs, or medications in a way that feels hard to control",
        "helper": "Include using more than intended or using to cope with feelings.",
        "domain": "Substance use",
    },
    {
        "id": "eating_body",
        "text": "Eating, weight, exercise, or body image concerns taking up a lot of mental space",
        "helper": "Include restriction, bingeing, purging, compulsive exercise, or distress.",
        "domain": "Eating concerns",
    },
    {
        "id": "functioning",
        "text": "These difficulties are interfering with work, school, relationships, or self-care",
        "helper": "Rate the impact on your real life, not just how intense the feeling is.",
        "domain": "Functioning",
    },
]

QUESTION_IDS = {question["id"] for question in QUESTIONS}

DEPRESSION_IDS = [
    "interest",
    "low_mood",
    "sleep",
    "energy",
    "appetite",
    "self_worth",
    "focus",
    "movement",
    "self_harm",
]
ANXIETY_IDS = [
    "nervous",
    "worry_control",
    "worry_many",
    "relax",
    "restless",
    "irritable",
    "dread",
]
STRESS_IDS = ["overwhelmed", "burnout", "sleep", "functioning"]
TRAUMA_IDS = ["intrusions", "avoidance", "hypervigilance", "functioning"]
MOOD_ELEVATION_IDS = ["elevated_energy", "less_sleep", "impulsive", "functioning"]
REALITY_TESTING_IDS = ["unusual_perceptions", "functioning"]
SUBSTANCE_IDS = ["substances", "functioning"]
EATING_IDS = ["eating_body", "functioning"]

CATEGORY_META = {
    "depression": {
        "label": "Depression symptoms",
        "explanation": "Low mood, loss of interest, fatigue, sleep or appetite shifts, and self-critical thoughts are clustering together.",
    },
    "anxiety": {
        "label": "Anxiety symptoms",
        "explanation": "Worry, tension, restlessness, irritability, and fear signals are clustering together.",
    },
    "stress": {
        "label": "Stress or burnout strain",
        "explanation": "Pressure, emotional drain, sleep disruption, and life interference are prominent.",
    },
    "trauma": {
        "label": "Trauma-related symptoms",
        "explanation": "Intrusions, avoidance, and feeling on guard may be linked to a difficult or threatening event.",
    },
    "mood_elevation": {
        "label": "Mood elevation warning signs",
        "explanation": "Unusually high energy, reduced need for sleep, or risky impulsivity can deserve prompt professional review.",
    },
    "reality_testing": {
        "label": "Reality-testing concerns",
        "explanation": "Unshared perceptions or beliefs can be distressing and are worth discussing with a clinician soon.",
    },
    "substance": {
        "label": "Substance use concerns",
        "explanation": "Alcohol, drug, or medication use may be becoming difficult to control or tied to coping.",
    },
    "eating": {
        "label": "Eating or body image concerns",
        "explanation": "Eating, weight, exercise, or body image concerns may be taking up significant mental space.",
    },
}


def get_questionnaire() -> Dict[str, object]:
    return {
        "title": "NeuroChat Mental Health Screening",
        "timeframe": "Over the last 2 weeks, how often have you been bothered by each item?",
        "disclaimer": DISCLAIMER,
        "options": OPTIONS,
        "questions": QUESTIONS,
        "sources": [
            {
                "label": "PHQ Screeners",
                "url": "https://www.phqscreeners.com/select-screener",
            },
            {
                "label": "988 Suicide & Crisis Lifeline",
                "url": "https://988lifeline.org/",
            },
        ],
    }


def analyze_answers(answers: Iterable[object]) -> Dict[str, object]:
    values = _normalize_answers(answers)
    missing = sorted(QUESTION_IDS - set(values))
    if missing:
        raise ValueError("Missing answers for: " + ", ".join(missing))

    scores = {
        "depression": _score_dimension(values, DEPRESSION_IDS, 27, _phq_severity),
        "anxiety": _score_dimension(values, ANXIETY_IDS, 21, _gad_severity),
        "stress": _score_dimension(values, STRESS_IDS, 12, _percent_severity),
        "trauma": _score_dimension(values, TRAUMA_IDS, 12, _percent_severity),
        "mood_elevation": _score_dimension(values, MOOD_ELEVATION_IDS, 12, _flag_severity),
        "reality_testing": _score_dimension(values, REALITY_TESTING_IDS, 6, _flag_severity),
        "substance": _score_dimension(values, SUBSTANCE_IDS, 6, _flag_severity),
        "eating": _score_dimension(values, EATING_IDS, 6, _flag_severity),
    }

    _apply_clinical_flags(values, scores)
    crisis = values["self_harm"] > 0
    overall_level, overall_label = _overall_level(scores, crisis)
    top_matches = _rank_matches(scores)

    return {
        "created_at": datetime.now(timezone.utc).isoformat(),
        "overall_level": overall_level,
        "overall_label": overall_label,
        "crisis": crisis,
        "disclaimer": DISCLAIMER,
        "scores": scores,
        "top_matches": top_matches,
        "recommendations": _recommendations(values, scores, crisis, overall_level),
        "next_steps": _next_steps(crisis, overall_level),
    }


def _normalize_answers(answers: Iterable[object]) -> Dict[str, int]:
    values: Dict[str, int] = {}
    for answer in answers:
        if isinstance(answer, dict):
            question_id = answer.get("question_id")
            value = answer.get("value")
        else:
            question_id = getattr(answer, "question_id", None)
            value = getattr(answer, "value", None)

        if question_id not in QUESTION_IDS:
            raise ValueError(f"Unknown question id: {question_id}")
        if not isinstance(value, int) or value < 0 or value > 3:
            raise ValueError(f"Answer for {question_id} must be between 0 and 3")
        values[question_id] = value
    return values


def _score_dimension(values: Dict[str, int], ids: List[str], max_score: int, severity_fn) -> Dict[str, object]:
    score = sum(values[item_id] for item_id in ids)
    severity, weight = severity_fn(score, max_score)
    return {
        "score": score,
        "max_score": max_score,
        "severity": severity,
        "confidence": round(score / max_score, 3) if max_score else 0,
        "weight": weight,
    }


def _phq_severity(score: int, _: int) -> Tuple[str, int]:
    if score >= 20:
        return "severe", 4
    if score >= 15:
        return "moderately severe", 3
    if score >= 10:
        return "moderate", 2
    if score >= 5:
        return "mild", 1
    return "minimal", 0


def _gad_severity(score: int, _: int) -> Tuple[str, int]:
    if score >= 15:
        return "severe", 4
    if score >= 10:
        return "moderate", 2
    if score >= 5:
        return "mild", 1
    return "minimal", 0


def _percent_severity(score: int, max_score: int) -> Tuple[str, int]:
    ratio = score / max_score
    if ratio >= 0.72:
        return "high", 3
    if ratio >= 0.48:
        return "moderate", 2
    if ratio >= 0.25:
        return "mild", 1
    return "low", 0


def _flag_severity(score: int, max_score: int) -> Tuple[str, int]:
    ratio = score / max_score
    if ratio >= 0.5:
        return "high", 3
    if ratio >= 0.34:
        return "elevated", 2
    if score > 0:
        return "some signs", 1
    return "not indicated", 0


def _apply_clinical_flags(values: Dict[str, int], scores: Dict[str, Dict[str, object]]) -> None:
    if values["elevated_energy"] >= 2 and (values["less_sleep"] >= 2 or values["impulsive"] >= 2):
        scores["mood_elevation"]["severity"] = "high"
        scores["mood_elevation"]["weight"] = max(int(scores["mood_elevation"]["weight"]), 3)

    if values["unusual_perceptions"] >= 2:
        scores["reality_testing"]["severity"] = "high"
        scores["reality_testing"]["weight"] = max(int(scores["reality_testing"]["weight"]), 3)

    if values["substances"] >= 2:
        scores["substance"]["severity"] = "elevated"
        scores["substance"]["weight"] = max(int(scores["substance"]["weight"]), 2)

    if values["eating_body"] >= 2:
        scores["eating"]["severity"] = "elevated"
        scores["eating"]["weight"] = max(int(scores["eating"]["weight"]), 2)


def _overall_level(scores: Dict[str, Dict[str, object]], crisis: bool) -> Tuple[str, str]:
    if crisis:
        return "urgent", "Immediate support recommended"

    max_weight = max(int(score["weight"]) for score in scores.values())
    if max_weight >= 4:
        return "high", "High symptom load"
    if max_weight >= 3:
        return "elevated", "Elevated concern"
    if max_weight >= 2:
        return "moderate", "Moderate concern"
    if max_weight >= 1:
        return "mild", "Mild signals"
    return "low", "Low current signal"


def _rank_matches(scores: Dict[str, Dict[str, object]]) -> List[Dict[str, object]]:
    matches = []
    for key, score in scores.items():
        weight = int(score["weight"])
        if weight == 0:
            continue
        meta = CATEGORY_META[key]
        matches.append(
            {
                "key": key,
                "label": meta["label"],
                "severity": str(score["severity"]),
                "score": int(score["score"]),
                "max_score": int(score["max_score"]),
                "confidence": float(score["confidence"]),
                "explanation": meta["explanation"],
            }
        )

    matches.sort(key=lambda item: (item["confidence"], item["score"]), reverse=True)
    return matches[:4]


def _recommendations(
    values: Dict[str, int],
    scores: Dict[str, Dict[str, object]],
    crisis: bool,
    overall_level: str,
) -> List[str]:
    recommendations = []
    if crisis:
        recommendations.append(
            "Because self-harm thoughts were reported, contact a trusted person now. In the U.S. you can call or text 988; if there is immediate danger, call emergency services."
        )

    if overall_level in {"high", "elevated", "urgent"}:
        recommendations.append(
            "Consider booking an appointment with a licensed mental health professional and bringing these results as a starting point."
        )
    elif overall_level in {"moderate", "mild"}:
        recommendations.append(
            "Track symptoms for the next 1 to 2 weeks and consider reaching out to a counselor, primary care clinician, or trusted support person."
        )
    else:
        recommendations.append(
            "No strong symptom cluster was detected from these answers. Keep monitoring if your situation changes."
        )

    if int(scores["anxiety"]["weight"]) >= 2:
        recommendations.append(
            "For anxiety signals, try a short grounding exercise and reduce avoidant behaviors where safe; seek care if worry is disrupting life."
        )
    if int(scores["depression"]["weight"]) >= 2:
        recommendations.append(
            "For depression signals, prioritize sleep rhythm, small daily activity, and social contact while arranging professional support."
        )
    if int(scores["trauma"]["weight"]) >= 2:
        recommendations.append(
            "For trauma-related signals, avoid forcing exposure alone; trauma-informed therapy can help you work safely with reminders."
        )
    if int(scores["mood_elevation"]["weight"]) >= 3 or int(scores["reality_testing"]["weight"]) >= 3:
        recommendations.append(
            "Mood elevation or reality-testing concerns deserve prompt clinical review, especially if sleep is reduced or behavior feels hard to control."
        )
    if values["substances"] >= 2:
        recommendations.append(
            "If substance use feels hard to control, consider specialized support; avoid abruptly stopping alcohol or sedatives without medical advice."
        )
    return recommendations


def _next_steps(crisis: bool, overall_level: str) -> List[str]:
    if crisis:
        return [
            "Move away from anything you could use to hurt yourself.",
            "Call or text 988 in the U.S., or contact local emergency services if you may act on these thoughts.",
            "Tell one trusted person what is happening and stay near support.",
        ]

    if overall_level in {"high", "elevated"}:
        return [
            "Schedule a professional evaluation within the next few days.",
            "Share the top symptom matches and scores with a clinician.",
            "Repeat the screening after support begins to track change.",
        ]

    if overall_level in {"moderate", "mild"}:
        return [
            "Save or note the result and repeat the check-in soon.",
            "Choose one supportive action today: sleep routine, movement, food, connection, or reducing one stressor.",
            "Reach out sooner if symptoms intensify or functioning drops.",
        ]

    return [
        "Use this as a baseline.",
        "Repeat the screening if sleep, mood, worry, safety, or functioning changes.",
        "Reach out for help at any time if distress becomes hard to manage.",
    ]
