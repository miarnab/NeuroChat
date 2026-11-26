const jsonHeaders = {
  "Content-Type": "application/json",
};

async function parseJsonResponse(response, fallbackMessage) {
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.detail || data.message || fallbackMessage);
  }

  return data;
}

export async function fetchQuestionnaire() {
  const response = await fetch("/api/questions");
  return parseJsonResponse(response, "Questionnaire could not be loaded.");
}

export async function scoreAssessment(answers) {
  const response = await fetch("/api/assess", {
    method: "POST",
    headers: jsonHeaders,
    body: JSON.stringify({ answers }),
  });

  return parseJsonResponse(response, "The assessment could not be scored.");
}

export async function fetchHistory(limit = 6) {
  const response = await fetch(`/api/history?limit=${limit}`);
  return parseJsonResponse(response, "History could not be loaded.");
}

export async function deleteHistory() {
  const response = await fetch("/api/history", { method: "DELETE" });
  return parseJsonResponse(response, "History could not be cleared.");
}
