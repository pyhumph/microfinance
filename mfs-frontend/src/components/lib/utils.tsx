import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import axios from "axios";

const api = axios.create({
  baseURL: "https://system.reycanmicrofinance.co.tz",
});

// Add a request interceptor to attach the Authorization header
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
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
