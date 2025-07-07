// components/pages/MemberManagement.tsx
import React, { useState, useCallback } from "react";
import Layout from "../components/common/Layout";
import { Plus, Users, Search, X } from "lucide-react";
import { Button } from "../components/ui/Button";
import { MembersTable } from "../components/lib/MembersTable";
import { MemberForm } from "../components/lib/MemberForm";
import { useGroups } from "../components/hooks/useGroups";
import { useMembers } from "../components/hooks/useMember";

const MemberManagement = () => {
  const userRole = localStorage.getItem("userRole") || "admin";
  const [showMemberModal, setShowMemberModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [memberIdFilter, setMemberIdFilter] = useState("");
  const [editingMember, setEditingMember] = useState(null);

  const { groups } = useGroups();

  const {
    members,
    currentMemberPage,
    memberPages,
    paginatedMembers,
    filteredMembers,
    handleMemberPageChange,
    handleDeleteMember,
    getGroupName,
    getStatusColor,
    refreshMembers,
  } = useMembers(groups, searchQuery, memberIdFilter);

  const handleMemberSuccess = useCallback(() => {
    refreshMembers();
  }, [refreshMembers]);

  return (
    <Layout userRole={userRole}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Member Management
            </h1>
            <p className="text-gray-600">View and manage all members</p>
          </div>
          <div className="flex space-x-3">
            <Button
              onClick={() => setShowMemberModal(true)}
              className="flex items-center border border-white/20 hover:border-blue-300/30 bg-white/80 hover:bg-blue-50/70 backdrop-blur-sm transition-all duration-200 shadow-sm hover:shadow-md"
            >
              <Plus className="h-4 w-4 mr-2" />
              Register Member
            </Button>
          </div>
        </div>

        <div className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              className="pl-10 w-full p-2 border border-gray-300 rounded-md"
              placeholder="Search members by name, phone, or group..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="relative">
            <input
              type="text"
              className="w-full p-2 border border-gray-300 rounded-md"
              placeholder="Filter by Member No (e.g., MID001)"
              value={memberIdFilter}
              onChange={(e) => setMemberIdFilter(e.target.value)}
            />
          </div>
        </div>

        <div className="bg-white shadow rounded-lg overflow-hidden">
          <div className="p-6">
            <h2 className="text-lg font-semibold mb-4 flex items-center">
              <Users className="h-5 w-5 mr-2" />
              All Members ({filteredMembers.length})
            </h2>
            <MembersTable
              members={paginatedMembers}
              currentPage={currentMemberPage}
              totalPages={memberPages}
              onEdit={(member) => {
                setEditingMember(member);
                setShowMemberModal(true);
              }}
              onDelete={handleDeleteMember}
              onPageChange={handleMemberPageChange}
              getGroupName={getGroupName}
              getStatusColor={getStatusColor}
            />
          </div>
        </div>

        {showMemberModal && (
          <div className="fixed inset-0 bg-blue-50/30 backdrop-blur-[1px] flex items-center justify-center z-50 p-4">
            <div className="bg-white/95 rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-blue-100/40">
              <div className="flex justify-between items-center border-b border-blue-100/40 p-4 bg-blue-50/80">
                <h3 className="text-lg font-semibold text-blue-800">
                  {editingMember ? "Edit Member" : "Register New Member"}
                </h3>
                <button
                  onClick={() => {
                    setShowMemberModal(false);
                    setEditingMember(null);
                  }}
                  className="text-blue-500 hover:text-blue-700"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="p-4 bg-white/95">
                <MemberForm
                  member={editingMember}
                  groups={groups}
                  onCancel={() => {
                    setShowMemberModal(false);
                    setEditingMember(null);
                  }}
                  onSuccess={() => {
                    setShowMemberModal(false);
                    setEditingMember(null);
                    handleMemberSuccess();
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

export default MemberManagement;
