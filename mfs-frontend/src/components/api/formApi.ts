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
  const response = await formsApi.post("/", formData);
  return response.data;
};

export const updateForm = async (
  id: number,
  formData: Partial<CreateFormData>,
): Promise<Form> => {
  const response = await formsApi.patch(`/${id}`, formData);
  return response.data;
};

export const deleteForm = async (id: number): Promise<void> => {
  await formsApi.delete(`/${id}`);
};

export const updateFormStatus = async (
  id: number,
  status: UpdateFormStatus,
): Promise<Form> => {
  const response = await formsApi.patch(`/${id}/status`, status);
  return response.data;
};

export const searchForms = async (
  query?: string,
  status?: string,
): Promise<Form[]> => {
  const params = new URLSearchParams();
  if (query) params.append("query", query);
  if (status) params.append("status", status);

  const response = await formsApi.get(`/search?${params.toString()}`);
  return response.data;
};
