// api/membersApi.ts
import axios from "axios";
import type { Member, MemberSearchResult } from "../types";

const API_URL = "http://localhost:8080/api/members";

const membersApi = axios.create({
  baseURL: API_URL,
  timeout: 5000,
  headers: {
    "Content-Type": "application/json",
  },
});

membersApi.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.code === "ERR_NETWORK") {
      console.error("Network error - is the backend running?");
      throw new Error("Cannot connect to server. Please check your network and ensure the backend is running.");
    }
    throw error;
  }
);

export const getMembers = async (): Promise<Member[]> => {
  const response = await membersApi.get("/");
  return response.data;
};

export const createMember = async (memberData: Omit<Member, "id">): Promise<Member> => {
  const response = await membersApi.post("/", memberData);
  return response.data;
};

export const updateMember = async (id: number, memberData: Partial<Member>): Promise<Member> => {
  const response = await membersApi.put(`/${id}`, memberData);
  return response.data;
};

export const deleteMember = async (id: number): Promise<void> => {
  await membersApi.delete(`/${id}`);
};

export const searchMembers = async (query: string): Promise<Member[]> => {
  const response = await membersApi.get("/search", { params: { query } });
  return response.data;
};

export const searchMembersForLoan = async (query: string): Promise<MemberSearchResult[]> => {
  const response = await membersApi.get("/search", { params: { query } });
  return response.data.map((member: Member) => ({
    id: member.member_id,
    name: member.name,
    phone: member.phone,
    address: member.address,
    member_id: member.member_id
  }));
};

export const addMemberToGroup = async (memberId: number, groupId: number): Promise<Member> => {
  const response = await membersApi.post("/add-to-group", { memberId, groupId });
  return response.data;
};

export const removeMemberFromGroup = async (memberId: number): Promise<Member> => {
  const response = await membersApi.delete(`/${memberId}/group`);
  return response.data;
};

// Fetch members with search
export const fetchMembers = async (query: string) => {
  const response = await fetch(`http://localhost:8080/api/members/search?query=${encodeURIComponent(query)}`);
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to fetch members');
  }
  
  return response.json();
};