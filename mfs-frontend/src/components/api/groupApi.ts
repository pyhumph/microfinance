// api/groupApi.ts
import { api } from "../lib/utils";
import type { Group } from "../types";

export const getGroups = async (): Promise<Group[]> => {
  const response = await api.get("api/groups/");
  return response.data;
};

export const getGroupById = async (id: number): Promise<Group> => {
  const response = await api.get(`api/groups/${id}`);
  return response.data;
};

export const createGroup = async (groupData: Omit<Group, "id" | "group_number" | "createdAt" | "updatedAt">): Promise<Group> => {
  const response = await api.post("api/groups/", groupData);
  return response.data;
};

export const updateGroup = async (id: number, groupData: Partial<Group>): Promise<Group> => {
  const response = await api.put(`api/groups/${id}`, groupData);
  return response.data;
};

export const deleteGroup = async (id: number): Promise<void> => {
  await api.delete(`api/groups/${id}`);
};