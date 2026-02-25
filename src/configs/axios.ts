import axios from "axios";
import { LOCAL_STORAGE_NAME } from "@/configs/constants";
type AuthStorage = {
  token: string;
};

const auth = localStorage.getItem(LOCAL_STORAGE_NAME);

if (!auth && auth != "{}" && window.location.pathname !== "/login") {
  window.location.href = "/login";
}

let authObject: AuthStorage | null = null;

if (auth) {
  try {
    authObject = JSON.parse(auth) as AuthStorage;
  } catch {
    localStorage.removeItem(LOCAL_STORAGE_NAME);
  }
}

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    authorization: authObject?.token ? `Bearer ${authObject.token}` : undefined,
  },
});

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && window.location.pathname !== "/login") {
      localStorage.removeItem(LOCAL_STORAGE_NAME);
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export { axiosInstance };
