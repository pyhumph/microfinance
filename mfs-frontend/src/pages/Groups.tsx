import { useState, useCallback, useEffect } from "react";
import { Plus, Search, Users, X, Eye, UserPlus, ChevronLeft, ChevronRight, Trash2, Edit } from "lucide-react";
import { Button } from "../components/ui/Button";
import { GroupsTable } from "../components/lib/GroupsTable";
import { GroupForm } from "../components/lib/GroupForm";
import { useGroups } from "../components/hooks/useGroups";
import { useMembers } from "../components/hooks/useMember";
import { Input } from "../components/ui/Input";
import type { Group, Member } from "../types/index";
import { getGroups, createGroup, updateGroup, deleteGroup } from "../components/api/groupApi";
import { getMembers, addMemberToGroup } from "../components/api/memberApi";
import { getToken, getUser, getUserRole, getUserName, getIsAuthenticated, setToken, setUser, setUserRole, setUserName, setIsAuthenticated, clearAuthData } from "../utils/cookieUtils";
import { useToast } from "../components/ui/Toast";


interface AssignMemberModalProps {
  group: Group;
  members: Member[];
  onAssign: (memberId: number) => void;
  onClose: () => void;
}

const AssignMemberModal = ({
  group,
  members,
  onAssign,
  onClose,
}: AssignMemberModalProps) => {
  const [searchTerm, setSearchTerm] = useState("");

  const groupMembers = members.filter(member => member.groupId === group.id);
  const unassignedMembers = members.filter(
    (member) =>
      !member.groupId &&
      member.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="fixed inset-0 bg-gray-800/30 backdrop-blur-[1px] flex items-center justify-center z-50 p-4">
      <div className="bg-white/95 rounded-lg shadow-xl max-w-2xl w-full border border-blue-100/40">
        <div className="flex justify-between items-center border-b border-blue-100/40 p-4 bg-blue-50/80">
          <h3 className="text-lg font-semibold text-blue-800">
            Manage Members for {group.name}
          </h3>
          <button
            onClick={onClose}
            className="text-blue-500 hover:text-blue-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="p-4 bg-white/95">
          {/* Current Members Section */}
          <div className="mb-6">
            <h4 className="text-md font-medium mb-3 flex items-center gap-2">
              <Users className="h-4 w-4" />
              Current Members ({groupMembers.length}/3)
            </h4>
            {groupMembers.length > 0 ? (
              <div className="bg-gray-50 rounded-lg p-3">
                {groupMembers.map((member) => (
                  <div key={member.id} className="flex justify-between items-center py-2 border-b border-gray-200 last:border-b-0">
                    <div>
                      <div className="font-medium">{member.name}</div>
                      <div className="text-sm text-gray-500">{member.member_id}</div>
                    </div>
                    <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                      Member
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-4 text-gray-500 bg-gray-50 rounded-lg">
                No members assigned to this group
              </div>
            )}
          </div>

          {/* Add Members Section */}
          {groupMembers.length < 3 && (
            <div>
              <h4 className="text-md font-medium mb-3 flex items-center gap-2">
                <UserPlus className="h-4 w-4" />
                Add Members ({groupMembers.length}/3)
              </h4>
              <div className="mb-4 relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search unassigned members..."
                  className="pl-10 w-full p-2 border border-gray-300 rounded-md"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              <div className="max-h-60 overflow-y-auto">
                {unassignedMembers.length > 0 ? (
                  <ul className="space-y-2">
                    {unassignedMembers.map((member) => (
                      <li key={member.id}>
                        <button
                          type="button"
                          className="w-full text-left p-3 hover:bg-blue-50 rounded-md border border-gray-200"
                          onClick={() => onAssign(member.id)}
                        >
                          <div className="font-medium">{member.name}</div>
                          <div className="text-sm text-gray-500">
                            {member.member_id}
                          </div>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="text-center py-4 text-gray-500">
                    {searchTerm
                      ? "No matching unassigned members found"
                      : "No unassigned members available"}
                  </div>
                )}
              </div>
            </div>
          )}

          {groupMembers.length >= 3 && (
            <div className="text-center py-4 text-orange-600 bg-orange-50 rounded-lg">
              <p>This group has reached the maximum of 3 members.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const GroupManagement = () => {
  const { toast } = useToast();
  const userRole = getUserRole() || "admin";
  const [showGroupModal, setShowGroupModal] = useState(false);
  const [editingGroup, setEditingGroup] = useState<Group | null>(null);
  const [assigningToGroup, setAssigningToGroup] = useState<Group | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [groups, setGroups] = useState<Group[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  // Group form state
  const [groupFormData, setGroupFormData] = useState({
    name: "",
    group_number: "",
  });

  useEffect(() => {
    fetchGroups();
    fetchMembers();
  }, []);

  const generateGroupId = () => {
    const lastGroup = groups.sort((a, b) => {
      const aNum = parseInt(a.group_number.replace('GRP', ''));
      const bNum = parseInt(b.group_number.replace('GRP', ''));
      return bNum - aNum;
    })[0];

    let nextNumber = 1;
    if (lastGroup && lastGroup.group_number) {
      const lastNumber = parseInt(lastGroup.group_number.replace('GRP', ''));
      if (!isNaN(lastNumber)) {
        nextNumber = lastNumber + 1;
      }
    }

    return `GRP${nextNumber.toString().padStart(3, '0')}`;
  };

  const fetchGroups = async () => {
    setLoading(true);
    try {
      const data = await getGroups();
      setGroups(data);
    } catch (error) {
      console.error('Error fetching groups:', error);
      toast({
        title: "Error",
        description: "Failed to fetch groups. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchMembers = async () => {
    try {
      const data = await getMembers();
      setMembers(data);
    } catch (error) {
      console.error('Error fetching members:', error);
    }
  };

  const handleCreateGroup = async () => {
    try {
      if (!groupFormData.name) {
        toast({
          title: "Validation Error",
          description: "Please fill in the group name",
          variant: "destructive",
        });
        return;
      }

      // Generate group ID
      const groupId = generateGroupId();

      const newGroupData = {
        name: groupFormData.name,
        group_number: groupId,
      };

      const newGroup = await createGroup(newGroupData);
      setGroups((prev) => [...prev, newGroup]);
      setGroupFormData({ name: "", group_number: "" });
      setShowGroupModal(false);
      toast({
        title: "Success",
        description: "Group created successfully",
        variant: "default",
      });
    } catch (error) {
      console.error("Group creation error:", error);
      toast({
        title: "Error",
        description: `Failed to create group: ${error instanceof Error ? error.message : 'Unknown error'}`,
        variant: "destructive",
      });
    }
  };

  const handleUpdateGroup = async () => {
    if (!editingGroup) return;
    
    try {
      if (!groupFormData.name) {
        toast({
          title: "Validation Error",
          description: "Please fill in the group name",
          variant: "destructive",
        });
        return;
      }

      const updatedGroup = await updateGroup(editingGroup.id, {
        name: groupFormData.name,
        group_number: groupFormData.group_number,
      });

      setGroups((prev) => prev.map((g) => (g.id === updatedGroup.id ? updatedGroup : g)));
      setGroupFormData({ name: "", group_number: "" });
      setShowGroupModal(false);
      setEditingGroup(null);
      toast({
        title: "Success",
        description: "Group updated successfully",
        variant: "default",
      });
    } catch (error) {
      console.error("Group update error:", error);
      toast({
        title: "Error",
        description: `Failed to update group: ${error instanceof Error ? error.message : 'Unknown error'}`,
        variant: "destructive",
      });
    }
  };

  const handleDeleteGroup = async (groupId: number) => {
    // For now, we'll auto-confirm. In a real app, you'd use a custom confirmation dialog
    try {
      await deleteGroup(groupId);
      setGroups(prev => prev.filter(g => g.id !== groupId));
      toast({
        title: "Success",
        description: "Group deleted successfully",
        variant: "default",
      });
    } catch (error) {
      console.error('Error deleting group:', error);
      toast({
        title: "Error",
        description: "Failed to delete group. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleAssignMember = useCallback(
    async (memberId: number) => {
      if (!assigningToGroup) return;

      try {
        await addMemberToGroup(memberId, assigningToGroup.id);
        await fetchMembers(); // Refresh members list
        toast({
          title: "Success",
          description: `Member assigned to group ${assigningToGroup.name} successfully`,
          variant: "default",
        });
      } catch (error) {
        console.error('Error assigning member:', error);
        toast({
          title: "Error",
          description: "Failed to assign member to group. Please try again.",
          variant: "destructive",
        });
      }
    },
    [assigningToGroup, toast]
  );

  const getMemberCount = useCallback(
    (groupId: number) => {
      return members.filter((m) => m.groupId === groupId).length;
    },
    [members]
  );

  const handleSearchGroups = useCallback((query: string) => {
    if (!query.trim()) {
      setGroups(groups); // Show all groups when search is empty
      return;
    }

    const filtered = groups.filter(group => 
      group.name.toLowerCase().includes(query.toLowerCase()) ||
      group.group_number.toLowerCase().includes(query.toLowerCase())
    );
    
    // Update the displayed groups with filtered results
    setGroups(filtered);
  }, [groups]);

  // Pagination
  const totalPages = Math.ceil(groups.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentGroups = groups.slice(startIndex, endIndex);

  return (
    <div className="min-h-screen bg-gray-50 p-2 sm:p-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Group Management
            </h1>
            <p className="text-gray-600">
              Manage and track groups
            </p>
          </div>

          {/* Controls */}
          <div className="bg-white rounded-lg shadow-sm mb-6 p-4 sm:p-6">
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 w-full">
              {/* Search */}
              <div className="flex items-center gap-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <input
                    type="text"
                    placeholder="Search by group name or ID..."
                    value={searchQuery}
                    onChange={(e) => {
                      const query = e.target.value;
                      setSearchQuery(query);
                      handleSearchGroups(query);
                    }}
                    className="pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent w-64"
                  />
                </div>
              </div>

              {/* Add Button */}
              <div className="flex space-x-3">
                <button
                  onClick={() => {
                    setEditingGroup(null);
                    setGroupFormData({ name: "", group_number: "" });
                    setShowGroupModal(true);
                  }}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
                >
                  <Plus className="h-4 w-4" />
                  Create Group
                </button>
              </div>
            </div>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="text-center py-8">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <p className="mt-2 text-gray-600">Loading...</p>
            </div>
          )}

          {/* Table */}
          {!loading && (
            <div className="bg-white rounded-lg shadow-sm overflow-x-auto">
              <div className="min-w-[700px] sm:min-w-0 overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Group ID
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Group Name
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Members
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {currentGroups.map((group) => (
                      <tr key={group.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">
                          {group.group_number}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-gray-900">
                          {group.name}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-gray-900">
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                            getMemberCount(group.id) >= 3 
                              ? "bg-green-100 text-green-800" 
                              : "bg-yellow-100 text-yellow-800"
                          }`}>
                            {getMemberCount(group.id)}/3 members
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => setAssigningToGroup(group)}
                              className="text-blue-600 hover:text-blue-900 p-1 rounded hover:bg-blue-50"
                              title="View/Manage Members"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => {
                                setEditingGroup(group);
                                setGroupFormData({
                                  name: group.name,
                                  group_number: group.group_number,
                                });
                                setShowGroupModal(true);
                              }}
                              className="text-green-600 hover:text-green-900 p-1 rounded hover:bg-green-50"
                              title="Edit Group"
                            >
                              <Edit className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteGroup(group.id)}
                              className="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-50"
                              title="Delete Group"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="px-2 sm:px-6 py-4 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-2">
                <div className="text-sm text-gray-700">
                  Showing {startIndex + 1} to{" "}
                  {Math.min(endIndex, groups.length)} of{" "}
                  {groups.length} results
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() =>
                      setCurrentPage((prev) => Math.max(prev - 1, 1))
                    }
                    disabled={currentPage === 1}
                    className="p-2 rounded-lg border border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <span className="px-4 py-2 text-sm text-gray-700">
                    Page {currentPage} of {totalPages}
                  </span>
                  <button
                    onClick={() =>
                      setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                    }
                    disabled={currentPage === totalPages}
                    className="p-2 rounded-lg border border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Group Form Modal */}
          {showGroupModal && (
            <div className="fixed inset-0 bg-gray-800/30 backdrop-blur-[1px] flex items-center justify-center z-50 p-4">
              <div className="bg-white/95 rounded-lg shadow-xl max-w-md w-full border border-blue-100/40">
                <div className="flex justify-between items-center border-b border-blue-100/40 p-4 bg-blue-50/80">
                  <h3 className="text-lg font-semibold text-blue-800">
                    {editingGroup ? "Edit Group" : "Create New Group"}
                  </h3>
                  <button
                    onClick={() => {
                      setShowGroupModal(false);
                      setEditingGroup(null);
                    }}
                    className="text-blue-500 hover:text-blue-700"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <div className="p-4 bg-white/95">
                  <div className="space-y-4">
                    {!editingGroup && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Group ID (Auto-generated)
                        </label>
                        <input
                          type="text"
                          value={generateGroupId()}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-500 cursor-not-allowed"
                          disabled
                        />
                      </div>
                    )}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Group Name
                      </label>
                      <input
                        type="text"
                        value={groupFormData.name}
                        onChange={(e) => setGroupFormData({ ...groupFormData, name: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Enter group name"
                      />
                    </div>
                  </div>
                  <div className="flex gap-3 mt-6">
                    <button
                      onClick={editingGroup ? handleUpdateGroup : handleCreateGroup}
                      className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
                      disabled={!groupFormData.name}
                    >
                      {editingGroup ? "Update" : "Create"}
                    </button>
                    <button
                      onClick={() => {
                        setShowGroupModal(false);
                        setEditingGroup(null);
                      }}
                      className="flex-1 border border-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Assign Member Modal */}
          {assigningToGroup && (
            <AssignMemberModal
              group={assigningToGroup}
              members={members}
              onAssign={handleAssignMember}
              onClose={() => setAssigningToGroup(null)}
            />
          )}
        </div>
      </div>
  );
};

export default GroupManagement;
