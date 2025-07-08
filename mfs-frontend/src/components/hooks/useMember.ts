// // hooks/useMembers.ts
// import { useState, useEffect, useCallback, useMemo } from "react";
// import { mockMembers } from "../../mockData";
// import type { Group, Member } from "../types";
// import { getMembers, deleteMember } from "../api/memberApi";

// export const useMembers = (
//   groups: Group[],
//   searchQuery: string,
//   memberIdFilter: string
// ) => {
//   const [members, setMembers] = useState<Member[]>([]);
//   const [currentMemberPage, setCurrentMemberPage] = useState(1);
//   const [editingMember, setEditingMember] = useState<Member | null>(null);
//   const itemsPerPage = 10;

//   // Fetch members with error handling
//   const fetchMembers = useCallback(async () => {
//     try {
//       const data = await getMembers();
//       setMembers(data);
//     } catch (error) {
//       console.error("Error fetching members:", error);
//     }
//   }, []);

//   useEffect(() => {
//     fetchMembers();
//   }, [fetchMembers]);

//   // Filter and pagination logic
//   const filteredMembers = useMemo(() => {
//     return members.filter((member) => {
//       const matchesSearch = searchQuery
//         ? member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
//           member.phone.includes(searchQuery) ||
//           groups
//             .find((g) => g.id === member.groupId)
//             ?.name.toLowerCase()
//             .includes(searchQuery.toLowerCase())
//         : true;

//       const matchesMemberId = memberIdFilter
//         ? member.member_id.toLowerCase().includes(memberIdFilter.toLowerCase())
//         : true;

//       return matchesSearch && matchesMemberId;
//     });
//   }, [members, groups, searchQuery, memberIdFilter]);

//   const memberPages = Math.ceil(filteredMembers.length / itemsPerPage);
//   const paginatedMembers = useMemo(
//     () =>
//       filteredMembers.slice(
//         (currentMemberPage - 1) * itemsPerPage,
//         currentMemberPage * itemsPerPage
//       ),
//     [filteredMembers, currentMemberPage, itemsPerPage]
//   );

//   const handleMemberPageChange = (page: number) => {
//     setCurrentMemberPage(page);
//   };

//   const handleDeleteMember = async (memberId: number) => {
//     try {
//       await deleteMember(memberId);
//       await fetchMembers(); // Refresh the list after deletion
//     } catch (error) {
//       console.error("Error deleting member:", error);
//     }
//   };

//   const getGroupName = useCallback(
//     (groupId: number) => {
//       const group = groups.find((g) => g.id === groupId);
//       return group ? `${group.group_number} - ${group.name}` : "Unassigned";
//     },
//     [groups]
//   );

//   const getStatusColor = useCallback((status: string) => {
//     return status === "active"
//       ? "bg-green-100 text-green-800"
//       : "bg-gray-100 text-gray-800";
//   }, []);

//   return {
//     members,
//     currentMemberPage,
//     memberPages,
//     paginatedMembers,
//     filteredMembers,
//     editingMember,
//     setEditingMember,
//     handleMemberPageChange,
//     handleDeleteMember,
//     getGroupName,
//     getStatusColor,
//     refreshMembers: fetchMembers,
//   };
// };

// src/components/hooks/useMember.ts
import { useState, useEffect, useCallback, useMemo } from "react";
import { mockMembers } from "../api/mockData";
import type { Member, Group } from "../types/index";

interface UseMembersParams {
  groups: Group[];
  searchQuery?: string;
  memberIdFilter?: string;
}

export const useMembers = ({
  groups,
  searchQuery = "",
  memberIdFilter = "",
}: UseMembersParams) => {
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const itemsPerPage = 10;

  // Initialize with mock data
  useEffect(() => {
    setLoading(true);
    setError(null);

    const timer = setTimeout(() => {
      try {
        setMembers([...mockMembers]);
      } catch (err) {
        setError("Failed to load members data");
      } finally {
        setLoading(false);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  // Filter members based on search query
  const filteredMembers = useMemo(() => {
    return members.filter((member) => {
      const matchesSearch = searchQuery
        ? member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          member.phone.includes(searchQuery) ||
          (member.groupId &&
            groups
              .find((g) => g.id === member.groupId)
              ?.name.toLowerCase()
              .includes(searchQuery.toLowerCase()))
        : true;

      const matchesId = memberIdFilter
        ? member.member_id.toLowerCase().includes(memberIdFilter.toLowerCase())
        : true;

      return matchesSearch && matchesId;
    });
  }, [members, searchQuery, memberIdFilter, groups]);

  // Pagination logic
  const paginatedMembers = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredMembers.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredMembers, currentPage]);

  const totalPages = Math.ceil(filteredMembers.length / itemsPerPage);

  const refreshMembers = useCallback(() => {
    setLoading(true);
    setError(null);
    try {
      setMembers([...(mockMembers as unknown as Member[])]);
    } catch (err) {
      setError("Failed to refresh members data");
    } finally {
      setLoading(false);
    }
  }, []);

  const handleMemberPageChange = useCallback((page: number) => {
    setCurrentPage(page);
  }, []);

  const handleDeleteMember = useCallback(async (memberId: number) => {
    try {
      setLoading(true);
      // In a real app, you would call delete API here
      setMembers((prev) => prev.filter((m) => m.id !== memberId));
    } catch (err) {
      setError("Failed to delete member");
    } finally {
      setLoading(false);
    }
  }, []);

  const getGroupName = useCallback(
    (groupId: number | null) => {
      if (!groupId) return "Ungrouped";
      const group = groups.find((g) => g.id === groupId);
      return group ? group.name : "Unknown Group";
    },
    [groups]
  );

  const getStatusColor = useCallback((status: string) => {
    return status === "active"
      ? "bg-green-100 text-green-800"
      : "bg-red-100 text-red-800";
  }, []);

  return {
    members,
    filteredMembers,
    paginatedMembers,
    currentPage,
    memberPages: totalPages,
    loading,
    error,
    refreshMembers,
    handleMemberPageChange,
    handleDeleteMember,
    getGroupName,
    getStatusColor,
  };
};
