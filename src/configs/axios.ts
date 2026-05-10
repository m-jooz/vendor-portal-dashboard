import axios from "axios";
import { LOCAL_STORAGE_NAME } from "@/configs/constants";
type AuthStorage = {
  token: string;
};

const isLocalhost =
  typeof window !== "undefined" &&
  (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1");

const resolvedBaseURL =
  import.meta.env.VITE_API_URL ?? (isLocalhost ? "http://localhost:3000/api" : "/api");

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
  baseURL: resolvedBaseURL,
});

axiosInstance.interceptors.request.use((config) => {
  const rawAuth = localStorage.getItem(LOCAL_STORAGE_NAME);
  let token: string | undefined;

  if (rawAuth) {
    try {
      const parsed = JSON.parse(rawAuth) as Partial<AuthStorage> | null;
      token = parsed?.token;
    } catch {
      token = undefined;
    }
  }

  config.headers = config.headers ?? {};

  if (token) {
    (config.headers as any).authorization = `Bearer ${token}`;
  } else {
    delete (config.headers as any).authorization;
  }

  return config;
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
