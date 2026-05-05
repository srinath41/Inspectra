const BASE_URL = "http://localhost:5029";

export const getHistory = async () => {
    const res = await fetch(`${BASE_URL}/api/run/history`);
    return res.json();
};

export const saveRun = async (run) => {
  await fetch("http://localhost:5029/api/run/save", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(run),
  });
};