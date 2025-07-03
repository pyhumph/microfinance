// components/pages/MemberManagement.tsx
import React, { useState, useEffect, useCallback } from "react";
import Layout from "../components/common/Layout";
import { Plus, Users, Search } from "lucide-react";
import { Button } from "../components/ui/Button";
import { GroupsTable } from "../components/lib/GroupsTable";
import { GroupForm } from "../components/lib/GroupForm";
import { MembersTable } from "../components/lib/MembersTable";
import { MemberForm } from "../components/lib/MemberForm";
import { useGroups } from "../components/hooks/useGroups";
import { useMembers } from "../components/hooks/useMember";

const MemberManagement = () => {
  const userRole = localStorage.getItem("userRole") || "admin";
  const [showForm, setShowForm] = useState(false);
  const [showGroupForm, setShowGroupForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [memberIdFilter, setMemberIdFilter] = useState("");



  const {
    groups,
    currentGroupPage,
    groupPages,
    paginatedGroups,
    editingGroup,
    setEditingGroup,
    handleGroupPageChange,
    handleDeleteGroup,
    refreshGroups,
  } = useGroups();

  const {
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
    refreshMembers,
  } = useMembers(groups, searchQuery, memberIdFilter);

    // Create a derived member count function
    const getMemberCount = useCallback(
      (groupId: number) => {
        return members.filter((m) => m.groupId === groupId).length;
      },
      [members]
    );

    const handleGroupSuccess = useCallback(() => {
      setShowGroupForm(false);
      setEditingGroup(null);
      refreshGroups();
      refreshMembers();
    }, [refreshGroups, refreshMembers]);
  
    const handleMemberSuccess = useCallback(() => {
      setShowForm(false);
      setEditingMember(null);
      refreshMembers();
      refreshGroups();
    }, [refreshGroups, refreshMembers]);




  return (
    <Layout userRole={userRole}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {!showForm && !showGroupForm ? (
          <>
            <div className="flex justify-between items-center mb-6">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Member Management
                </h1>
                <p className="text-gray-600">
                  View and manage all members and groups
                </p>
              </div>
              <div className="flex space-x-3">
                <Button
                  variant="outline"
                  onClick={() => setShowGroupForm(true)}
                  className="flex items-center"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Create Group
                </Button>
                <Button
                  onClick={() => setShowForm(true)}
                  className="flex items-center"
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
                  onEdit={setEditingMember}
                  onDelete={handleDeleteMember}
                  onPageChange={handleMemberPageChange}
                  getGroupName={getGroupName}
                  getStatusColor={getStatusColor}
                />
              </div>
            </div>

            <div className="bg-white shadow rounded-lg overflow-hidden mt-8">
              <div className="p-6">
                <h2 className="text-lg font-semibold mb-4">
                  Groups ({groups.length})
                </h2>
                <GroupsTable
                  groups={paginatedGroups}
                  currentPage={currentGroupPage}
                  totalPages={groupPages}
                  onEdit={setEditingGroup}
                  onDelete={handleDeleteGroup}
                  onPageChange={handleGroupPageChange}
                  getMemberCount={getMemberCount}
                />
              </div>
            </div>
          </>
        ) : showGroupForm ? (
          <GroupForm
            group={editingGroup}
            onCancel={() => {
              setShowGroupForm(false);
              setEditingGroup(null);
            }}
            // onSuccess={() => {
            //   setShowGroupForm(false);
            //   setEditingGroup(null);
            // }}
            onSuccess={handleGroupSuccess}
          />
        ) : (
          <MemberForm
            member={editingMember}
            groups={groups}
            onCancel={() => {
              setShowForm(false);
              setEditingMember(null);
            }}
            // onSuccess={() => {
            //   setShowForm(false);
            //   setEditingMember(null);
            // }}
            onSuccess={handleMemberSuccess}
          />
        )}
      </div>
    </Layout>
  );
};

export default MemberManagement;