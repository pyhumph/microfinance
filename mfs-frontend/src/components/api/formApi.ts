import axios from "axios";
import type { Form, CreateFormData, UpdateFormStatus } from "../types";

const API_URL = "http://localhost:8080/api/forms";

const formsApi = axios.create({
  baseURL: API_URL,
  timeout: 5000,
  headers: {
    "Content-Type": "application/json",
  },
});

formsApi.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.code === "ERR_NETWORK") {
      console.error("Network error - is the backend running?");
      throw new Error(
        "Cannot connect to server. Please check your network and ensure the backend is running.",
      );
    }
    throw error;
  },
);

export const getForms = async (): Promise<Form[]> => {
  const response = await formsApi.get("/");
  return response.data;
};

export const createForm = async (formData: CreateFormData): Promise<Form> => {
  try {
    const response = await formsApi.post("/", formData);
    return response.data;
  } catch (error) {
    if (error.response?.data?.details) {
      // Handle validation errors from backend
      const errorMessages = error.response.data.details
        .map((err) => err.message)
        .join("\n");
      throw new Error(errorMessages);
    }
    throw error;
  }
};

export const updateFormStatus = async (
  id: number,
  status: UpdateFormStatus,
): Promise<Form> => {
  const response = await formsApi.patch(`/${id}/status`, status);
  return response.data;
};

