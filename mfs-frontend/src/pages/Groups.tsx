// components/pages/GroupManagement.tsx
import React, { useState, useCallback } from "react";
import Layout from "../components/common/Layout";
import { Plus, Users, X } from "lucide-react";
import { Button } from "../components/ui/Button";
import { GroupsTable } from "../components/lib/GroupsTable";
import { GroupForm } from "../components/lib/GroupForm";
import { useGroups } from "../components/hooks/useGroups";
import { useMembers } from "../components/hooks/useMember";

const GroupManagement = () => {
  const userRole = localStorage.getItem("userRole") || "admin";
  const [showGroupModal, setShowGroupModal] = useState(false);
  const [editingGroup, setEditingGroup] = useState(null);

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
      </div>
    </Layout>
  );
};

export default GroupManagement;
