const BASE_URL = "http://localhost:5029";

export const analyzeCodeApi = async (code) => {
  const res = await fetch(`${BASE_URL}/api/code/analyze`, {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({ code }),
  });

  return res.json();
};

export const executeCodeApi = async (code) => {
  const res = await fetch(`${BASE_URL}/api/execute`, {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({ code, language: "javascript" }),
  });

  return res.json();
};