import axios from 'axios';
import type { Form, CreateFormData, UpdateFormStatus } from '../types';
import type { MemberOption } from "../types/index";


const API_URL = 'http://localhost:8080/api/forms';

const groupsApi = axios.create({
  baseURL: API_URL,
  timeout: 5000,
  headers: {
    "Content-Type": "application/json",
  },
});

groupsApi.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.code === "ERR_NETWORK") {
      console.error("Network error - is the backend running?");
      throw new Error("Cannot connect to server. Please check your network and ensure the backend is running.");
    }
    throw error;
  }
);

export const getForms = async (): Promise<Form[]> => {
  const response = await axios.get(API_URL);
  return response.data;
};

export const createForm = async (formData: CreateFormData): Promise<Form> => {
  const response = await axios.post(API_URL, formData);
  return response.data;
};

export const updateFormStatus = async (id: number, status: UpdateFormStatus): Promise<Form> => {
  const response = await axios.patch(`${API_URL}/${id}/status`, status);
  return response.data;
};

export const calculateFormPrice = (amount: number): number => {
  if (amount <= 599999) return 10000;
  if (amount <= 1499999) return 15000;
  return 20000;
};

export const searchMembers = async (query: string): Promise<MemberOption[]> => {
  const response = await axios.get(`${API_URL}/search-members`, {
    params: { query }
  });
  return response.data;
};

export const updateForm = async (id: number, formData: CreateFormData): Promise<Form> => {
  const response = await axios.put(`${API_URL}/${id}`, formData);
  return response.data;
};

export const deleteForm = async (id: number): Promise<void> => {
  await axios.delete(`${API_URL}/${id}`);
};