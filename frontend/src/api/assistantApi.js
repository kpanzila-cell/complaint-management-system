import axios from "axios";

const API_BASE = "http://localhost:8000";

export const sendMessage = (sessionId, text) =>
  axios.post(`${API_BASE}/assistant/message`, { session_id: sessionId, text });

export const uploadDocument = (sessionId, file) => {
  const formData = new FormData();
  formData.append("file", file);
  return axios.post(`${API_BASE}/assistant/upload?session_id=${sessionId}`, formData);
};