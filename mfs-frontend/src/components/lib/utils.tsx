import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import axios from "axios";
import { getToken } from "../../utils/cookieUtils";

// Determine the API URL based on the current environment
const getApiUrl = () => {
  // If we're in development (localhost), use the proxy
  if (window.location.hostname === "localhost") {
    return "";
  }
  // If we're on the VPS, use the backend URL
  return "http://161.97.122.124:8080";
};

const api = axios.create({
  baseURL: getApiUrl(),
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor to attach the Authorization header
api.interceptors.request.use(
  (config) => {
    console.log("Making request to:", config.url);
    const token = getToken(); // Use cookies instead of localStorage
    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

export { api };

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
