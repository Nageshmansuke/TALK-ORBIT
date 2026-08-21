import axios from "axios";
import { HOST } from "./constants";

const apiClient = axios.create({
  baseURL: HOST || undefined,
  withCredentials: true,
  timeout: 20000,
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    if (
      error.response?.status === 401 &&
      !original._retry &&
      !original.url?.includes("/login") &&
      !original.url?.includes("/signup") &&
      !original.url?.includes("/refresh")
    ) {
      original._retry = true;
      try {
        await apiClient.post("/api/auth/refresh");
        return apiClient(original);
      } catch {
        return Promise.reject(error);
      }
    }
    return Promise.reject(error);
  }
);

export default apiClient;
