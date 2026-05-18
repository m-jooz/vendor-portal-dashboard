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

// const baseUrl = "http://localhost:3005/api";
const baseUrl = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

const axiosInstance = axios.create({
  baseURL: baseUrl,
  headers: {
    authorization: authObject?.token ? `Bearer ${authObject.token}` : undefined,
  },
});

const redirectToLogin = () => {
  // keep auth in storage; some APIs incorrectly return 401 for permission errors
  if (window.location.pathname !== "/login") {
    window.location.href = "/login";
  }
};

const hasStoredToken = () => {
  const raw = localStorage.getItem(LOCAL_STORAGE_NAME);
  if (!raw) return false;
  try {
    const parsed = JSON.parse(raw) as Partial<AuthStorage> | null;
    return typeof parsed?.token === "string" && parsed.token.length > 0;
  } catch {
    return false;
  }
};

axiosInstance.interceptors.request.use(
  (config) => {
    const latestAuth = localStorage.getItem(LOCAL_STORAGE_NAME);
    if (latestAuth) {
      try {
        const parsed = JSON.parse(latestAuth);
        if (parsed?.token) {
          config.headers = config.headers ?? {};
          (config.headers as any).Authorization = `Bearer ${parsed.token}`;
          (config.headers as any).authorization = `Bearer ${parsed.token}`;
        }
      } catch {
        redirectToLogin();
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Helpful debug in devtools to identify which endpoint causes the logout
      // eslint-disable-next-line no-console
      console.warn(
        "[auth] 401 from",
        error?.config?.method,
        error?.config?.url,
        error?.response?.data
      );
      // Redirect only when we don't have a token (not logged in).
      // If a token exists but API returns 401, treat it as an API/permission issue and let the page handle it.
      if (!hasStoredToken()) {
        redirectToLogin();
      }
    }
    return Promise.reject(error);
  }
);

// axiosInstance.interceptors.response.use(
//   (response) => response,
//   (error) => {
//     if (error.response?.status === 401 && window.location.pathname !== "/login") {
//       localStorage.removeItem(LOCAL_STORAGE_NAME);
//       window.location.href = "/login";
//     }
//     return Promise.reject(error);
//   }
// );

export { axiosInstance };
