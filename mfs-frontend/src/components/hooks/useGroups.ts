// hooks/useGroups.ts
import { useState, useEffect, useCallback } from "react";
import type { Group } from "../types";
import { getGroups, deleteGroup } from "../api/groupApi";

export const useGroups = () => {
  const [groups, setGroups] = useState<Group[]>([]);
  const [currentGroupPage, setCurrentGroupPage] = useState(1);
  const [editingGroup, setEditingGroup] = useState<Group | null>(null);
  const itemsPerPage = 10;

  // Fetch groups with error handling
  const fetchGroups = useCallback(async () => {
    try {
      const data = await getGroups();
      setGroups(data);
    } catch (error) {
      console.error("Error fetching groups:", error);
    }
  }, []);

  useEffect(() => {
    fetchGroups();
  }, [fetchGroups]);

  // Pagination logic
  const groupPages = Math.ceil(groups.length / itemsPerPage);
  const paginatedGroups = groups.slice(
    (currentGroupPage - 1) * itemsPerPage,
    currentGroupPage * itemsPerPage
  );

  const handleGroupPageChange = (page: number) => {
    setCurrentGroupPage(page);
  };

  const handleDeleteGroup = async (groupId: number) => {
    try {
      await deleteGroup(groupId);
      await fetchGroups(); // Refresh the list after deletion
    } catch (error) {
      console.error("Error deleting group:", error);
    }
  };

  const getMemberCount = useCallback(
    (groupId: number) => {
      // This would be replaced with actual count from API or context
      return groups.find((g) => g.id === groupId)?.memberCount || 0;
    },
    [groups]
  );

  return {
    groups,
    currentGroupPage,
    groupPages,
    paginatedGroups,
    editingGroup,
    setEditingGroup,
    handleGroupPageChange,
    handleDeleteGroup,
    getMemberCount,
    refreshGroups: fetchGroups,
  };
};