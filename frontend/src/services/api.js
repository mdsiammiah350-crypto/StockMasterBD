import axios from "axios";
let inMemoryToken = null;
function setApiToken(token) {
  inMemoryToken = token;
}
function getApiToken() {
  return inMemoryToken;
}
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  withCredentials: true,
  headers: {
    "X-Requested-With": "StockMasterBD"
  }
});
api.interceptors.request.use((config) => {
  if (inMemoryToken) {
    config.headers.Authorization = `Bearer ${inMemoryToken}`;
  }
  return config;
});
function extractErrorMessage(err, fallback = "Something went wrong.") {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data;
    if (data?.message) return data.message;
    if (err.message) return err.message;
  }
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}
export {
  api,
  extractErrorMessage,
  getApiToken,
  setApiToken
};
