import React, { useState, useCallback } from "react";
import Layout from "../components/common/Layout";
import { Plus, Users, Search, X } from "lucide-react";
import { Button } from "../components/ui/Button";
import { MembersTable } from "../components/lib/MembersTable";
import { MemberForm } from "../components/lib/MemberForm";
import { useGroups } from "../components/hooks/useGroups";
import { useMembers } from "../components/hooks/useMember";
import { Input } from "../components/ui/Input";
import type { Member } from "../types/index";

const MemberManagement = () => {
  const userRole = localStorage.getItem("userRole") || "admin";
  const [showMemberModal, setShowMemberModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [memberIdFilter, setMemberIdFilter] = useState("");
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [error, setError] = useState<string | null>(null);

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
  } = useMembers({ groups, searchQuery, memberIdFilter });

  const handleMemberSuccess = useCallback(() => {
    refreshMembers();
    setError(null);
  }, [refreshMembers]);

  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
  }, []);

  const handleFilter = useCallback((filter: string) => {
    setMemberIdFilter(filter);
  }, []);

  const handleDelete = useCallback(
    async (id: number) => {
      try {
        await handleDeleteMember(id);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to delete member"
        );
      }
    },
    [handleDeleteMember]
  );

  return (
    <Layout userRole={userRole}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {error && (
          <div className="mb-4 p-4 bg-red-100 text-red-700 rounded-md">
            {error}
          </div>
        )}

        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Member Management
            </h1>
            <p className="text-gray-600">View and manage all members</p>
          </div>
          <div className="flex space-x-3">
            <Button
              onClick={() => {
                setEditingMember(null);
                setShowMemberModal(true);
              }}
              className="flex items-center border border-blue-500 hover:border-blue-700 hover:bg-blue-50 transition-colors duration-200"
            >
              <Plus className="h-4 w-4 mr-2" />
              Register Member
            </Button>
          </div>
        </div>

        <div className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative">
            <Input
              id="memberSearch"
              value={searchQuery}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                handleSearch(e.target.value)
              }
              placeholder="Search members by name, phone, or group..."
            />
            <Search className="absolute right-3 top-3 h-4 w-4 text-gray-400" />
          </div>
          <div className="relative">
            <Input
              value={memberIdFilter}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                handleFilter(e.target.value)
              }
              placeholder="Filter by Member No (e.g., MID001)"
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
              onEdit={(member: Member) => {
                setEditingMember(member);
                setShowMemberModal(true);
              }}
              onDelete={handleDelete}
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
                  aria-label="Close modal"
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
                  onSuccess={handleMemberSuccess}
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
