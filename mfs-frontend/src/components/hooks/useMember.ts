// hooks/useMembers.ts
import { useState, useEffect, useCallback, useMemo } from "react";
import type { Group, Member } from "../types";
import { getMembers, deleteMember } from "../api/memberApi";

export const useMembers = (
  groups: Group[],
  searchQuery: string,
  memberIdFilter: string
) => {
  const [members, setMembers] = useState<Member[]>([]);
  const [currentMemberPage, setCurrentMemberPage] = useState(1);
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const itemsPerPage = 10;

  // Fetch members with error handling
  const fetchMembers = useCallback(async () => {
    try {
      const data = await getMembers();
      setMembers(data);
    } catch (error) {
      console.error("Error fetching members:", error);
    }
  }, []);

  useEffect(() => {
    fetchMembers();
  }, [fetchMembers]);

  // Filter and pagination logic
  const filteredMembers = useMemo(() => {
    return members.filter((member) => {
      const matchesSearch = searchQuery
        ? member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          member.phone.includes(searchQuery) ||
          groups
            .find((g) => g.id === member.groupId)
            ?.name.toLowerCase()
            .includes(searchQuery.toLowerCase())
        : true;

      const matchesMemberId = memberIdFilter
        ? member.member_id.toLowerCase().includes(memberIdFilter.toLowerCase())
        : true;

      return matchesSearch && matchesMemberId;
    });
  }, [members, groups, searchQuery, memberIdFilter]);

  const memberPages = Math.ceil(filteredMembers.length / itemsPerPage);
  const paginatedMembers = useMemo(
    () =>
      filteredMembers.slice(
        (currentMemberPage - 1) * itemsPerPage,
        currentMemberPage * itemsPerPage
      ),
    [filteredMembers, currentMemberPage, itemsPerPage]
  );

  const handleMemberPageChange = (page: number) => {
    setCurrentMemberPage(page);
  };

  const handleDeleteMember = async (memberId: number) => {
    try {
      await deleteMember(memberId);
      await fetchMembers(); // Refresh the list after deletion
    } catch (error) {
      console.error("Error deleting member:", error);
    }
  };

  const getGroupName = useCallback(
    (groupId: number) => {
      const group = groups.find((g) => g.id === groupId);
      return group ? `${group.group_number} - ${group.name}` : "Unassigned";
    },
    [groups]
  );

  const getStatusColor = useCallback((status: string) => {
    return status === "active"
      ? "bg-green-100 text-green-800"
      : "bg-gray-100 text-gray-800";
  }, []);

  return {
    members,
    currentMemberPage,
    memberPages,
    paginatedMembers,
    filteredMembers,
    editingMember,
    setEditingMember,
    handleMemberPageChange,
    handleDeleteMember,
    getGroupName,
    getStatusColor,
    refreshMembers: fetchMembers,
  };
};