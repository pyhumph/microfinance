import { api } from "../lib/utils";
import type { Form, CreateFormData, UpdateFormStatus } from "../types";

export const getForms = async (): Promise<Form[]> => {
  const response = await api.get("api/forms/");
  return response.data;
};

export const createForm = async (formData: CreateFormData): Promise<Form> => {
  const response = await api.post("api/forms/", formData);
  return response.data;
};

export const updateForm = async (
  id: number,
  formData: Partial<CreateFormData>,
): Promise<Form> => {
  const response = await api.patch(`api/forms/${id}`, formData);
  return response.data;
};

export const deleteForm = async (id: number): Promise<void> => {
  await api.delete(`api/forms/${id}`);
};

export const updateFormStatus = async (
  id: number,
  status: UpdateFormStatus,
): Promise<Form> => {
  const response = await api.patch(`api/forms/${id}/status`, status);
  return response.data;
};

export const searchForms = async (
  query?: string,
  status?: string,
): Promise<Form[]> => {
  const params = new URLSearchParams();
  if (query) params.append("query", query);
  if (status) params.append("status", status);

  const response = await api.get(`api/forms/search?${params.toString()}`);
  return response.data;
};
