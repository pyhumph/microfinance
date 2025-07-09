// api/groupApi.ts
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

export const getGroupById = async (id: number): Promise<Group> => {
  const response = await groupsApi.get(`/${id}`);
  return response.data;
};

export const createGroup = async (groupData: Omit<Group, "id" | "group_number" | "createdAt" | "updatedAt">): Promise<Group> => {
  const response = await groupsApi.post("/", groupData);
  return response.data;
};

export const updateGroup = async (id: number, groupData: Partial<Group>): Promise<Group> => {
  const response = await groupsApi.put(`/${id}`, groupData);
  return response.data;
};

export const deleteGroup = async (id: number): Promise<void> => {
  await groupsApi.delete(`/${id}`);
};