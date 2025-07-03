// api/groupsApi.ts
import axios from "axios";
import type { Group } from "../types";

const API_URL = "http://localhost:8080/api/groups";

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

export const getGroups = async (): Promise<Group[]> => {
  const response = await groupsApi.get("/");
  return response.data;
};

export const createGroup = async (name: string): Promise<Group> => {
  const response = await groupsApi.post("/", { name });
  return response.data;
};

export const updateGroup = async (id: number, name: string): Promise<Group> => {
  const response = await groupsApi.put(`/${id}`, { name });
  return response.data;
};

export const deleteGroup = async (id: number): Promise<void> => {
  await groupsApi.delete(`/${id}`);
};