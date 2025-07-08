import { useState, useCallback } from "react";
import Layout from "../components/common/Layout";
import { Plus, Search, Users, X } from "lucide-react";
import { Button } from "../components/ui/Button";
import { GroupsTable } from "../components/lib/GroupsTable";
import { GroupForm } from "../components/lib/GroupForm";
import { useGroups } from "../components/hooks/useGroups";
import { useMembers } from "../components/hooks/useMember";
import { Input } from "../components/ui/Input";
import type { Group, Member } from "../types/index";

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

  const unassignedMembers = members.filter(
    (member) =>
      !member.groupId &&
      member.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">
            Assign Members to {group.name}
          </h3>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mb-4 relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search members..."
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
                    className="w-full text-left p-2 hover:bg-blue-50 rounded-md"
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
                ? "No matching members found"
                : "No unassigned members"}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const GroupManagement = () => {
  const userRole = localStorage.getItem("userRole") || "admin";
  const [showGroupModal, setShowGroupModal] = useState(false);
  const [editingGroup, setEditingGroup] = useState<Group | null>(null);
  const [assigningToGroup, setAssigningToGroup] = useState<Group | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const {
    groups,
    currentGroupPage,
    groupPages,
    paginatedGroups,
    handleGroupPageChange,
    handleDeleteGroup,
    refreshGroups,
  } = useGroups();

  const { members, refreshMembers } = useMembers(groups);

  const handleAssignMember = useCallback(
    (memberId: number) => {
      // In a real app, you would call an API here
      alert(`Member ${memberId} assigned to group ${assigningToGroup?.name}`);
      setAssigningToGroup(null);
    },
    [assigningToGroup]
  );

  const getMemberCount = useCallback(
    (groupId: number) => {
      return members.filter((m) => m.groupId === groupId).length;
    },
    [members]
  );

  const handleGroupSuccess = useCallback(() => {
    refreshGroups();
    refreshMembers();
  }, [refreshGroups, refreshMembers]);

  const handleSearchMembers = useCallback((query: string) => {
    // Implement search functionality here
    console.log("Searching for:", query);
  }, []);

  return (
    <Layout userRole={userRole}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Group Management
            </h1>
            <p className="text-gray-600">View and manage all groups</p>
          </div>
          <div className="flex space-x-3">
            <Button
              onClick={() => setShowGroupModal(true)}
              className="flex items-center border border-white/20 hover:border-blue-300/30 bg-white/80 hover:bg-blue-50/70 backdrop-blur-sm transition-all duration-200 shadow-sm hover:shadow-md"
            >
              <Plus className="h-4 w-4 mr-2" />
              Create Group
            </Button>
          </div>
        </div>

        <div className="relative mb-6">
          <Input
            id="groupSearch"
            value={searchQuery}
            onChange={(e) => {
              const query = e.target.value;
              setSearchQuery(query);
              handleSearchMembers(query);
            }}
            placeholder="Search by group ID or name"
          />
          <Search className="absolute right-3 top-3 h-4 w-4 text-gray-400" />
        </div>

        <div className="bg-white shadow rounded-lg overflow-hidden">
          <div className="p-6">
            <h2 className="text-lg font-semibold mb-4 flex items-center">
              <Users className="h-5 w-5 mr-2" />
              All Groups ({groups.length})
            </h2>
            <GroupsTable
              groups={paginatedGroups}
              currentPage={currentGroupPage}
              totalPages={groupPages}
              onEdit={(group) => {
                setEditingGroup(group);
                setShowGroupModal(true);
              }}
              onDelete={handleDeleteGroup}
              onPageChange={handleGroupPageChange}
              getMemberCount={getMemberCount}
              onAssignMembers={(group: any) => setAssigningToGroup(group)}
            />
          </div>
        </div>

        {showGroupModal && (
          <div className="fixed inset-0 bg-blue-50/30 backdrop-blur-[1px] flex items-center justify-center z-50 p-4">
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
              <div className="p-4 bg-white/90 rounded-b-lg">
                <GroupForm
                  group={editingGroup}
                  onCancel={() => {
                    setShowGroupModal(false);
                    setEditingGroup(null);
                  }}
                  onSuccess={() => {
                    setShowGroupModal(false);
                    setEditingGroup(null);
                    handleGroupSuccess();
                  }}
                />
              </div>
            </div>
          </div>
        )}

        {assigningToGroup && (
          <AssignMemberModal
            group={assigningToGroup}
            members={members}
            onAssign={handleAssignMember}
            onClose={() => setAssigningToGroup(null)}
          />
        )}
      </div>
    </Layout>
  );
};

export default GroupManagement;
