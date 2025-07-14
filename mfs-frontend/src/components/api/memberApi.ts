// api/membersApi.ts
import type { Member, MemberSearchResult } from "../types";
import { api } from "../lib/utils";

export const getMembers = async (): Promise<Member[]> => {
  const response = await api.get("api/members/");
  return response.data;
};

export const createMember = async (memberData: Omit<Member, "id">): Promise<Member> => {
  const response = await api.post("api/members/", memberData);
  return response.data;
};

export const updateMember = async (id: number, memberData: Partial<Member>): Promise<Member> => {
  const response = await api.put(`api/members/${id}`, memberData);
  return response.data;
};

export const deleteMember = async (id: number): Promise<void> => {
  await api.delete(`api/members/${id}`);
};

export const searchMembers = async (query: string): Promise<Member[]> => {
  const response = await api.get("api/members/search", { params: { query } });
  return response.data;
};

export const searchMembersForLoan = async (query: string): Promise<MemberSearchResult[]> => {
  const response = await api.get("api/members/search", { params: { query } });
  return response.data.map((member: Member) => ({
    id: member.member_id,
    name: member.name,
    phone: member.phone,
    address: member.address,
    member_id: member.member_id
  }));
};

export const addMemberToGroup = async (memberId: number, groupId: number): Promise<Member> => {
  const response = await api.post("api/members/add-to-group", { memberId, groupId });
  return response.data;
};

export const removeMemberFromGroup = async (memberId: number): Promise<Member> => {
  const response = await api.delete(`api/members/${memberId}/group`);
  return response.data;
};

// Fetch members with search
export const fetchMembers = async (query: string) => {
  const response = await api.get(`api/members/search?query=${encodeURIComponent(query)}`);
  return response.data;
};