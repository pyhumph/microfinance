import React, { useState, useEffect } from "react";
import Layout from "../components/common/Layout";
import { Plus, Users, Search, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "../components/ui/Button";
import { GroupsTable } from "../components/lib/GroupsTable";
import { GroupForm } from "../components/lib/GroupForm";
import { MembersTable } from "../components/lib/MembersTable";
import { MemberForm } from "../components/lib/MemberForm";
import {
  getGroups,
  createGroup,
  updateGroup,
  deleteGroup,
} from "../components/api/apiService";

// Mock data for groups and members
// let mockGroups = [
//   { id: "1", number: "GRP001", name: "Sunrise Group" },
//   { id: "2", number: "GRP002", name: "Harvest Group" },
//   { id: "3", number: "GRP003", name: "Prosperity Group" },
// ];

let mockMembers = [
  // {
  //   id: "MID001",
  //   groupId: "1",
  //   name: "Jane Doe",
  //   gender: "female",
  //   dob: "1985-05-15",
  //   phone: "+255123456789",
  //   address: "123 Main St, Dar es Salaam",
  //   dateRegistered: "2023-01-15",
  //   status: "active",
  // },
  // {
  //   id: "MID002",
  //   groupId: "2",
  //   name: "John Smith",
  //   gender: "male",
  //   dob: "1990-08-22",
  //   phone: "+255987654321",
  //   address: "456 Market Ave, Arusha",
  //   dateRegistered: "2023-02-20",
  //   status: "active",
  // },
  // {
  //   id: "MID003",
  //   groupId: "1",
  //   name: "Mary Johnson",
  //   gender: "female",
  //   dob: "1988-11-30",
  //   phone: "+255555123456",
  //   address: "789 Hill Rd, Mwanza",
  //   dateRegistered: "2023-03-10",
  //   status: "active",
  // },
];

const MemberManagement = () => {
  const userRole = localStorage.getItem("userRole") || "admin";
  const [showForm, setShowForm] = useState(false);
  const [groups, setGroups] = useState<Group[]>([]);
  const [showGroupForm, setShowGroupForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [editingMember, setEditingMember] = useState(null);
  const [editingGroup, setEditingGroup] = useState(null);
  const [memberIdFilter, setMemberIdFilter] = useState("");
  const [currentMemberPage, setCurrentMemberPage] = useState(1);
  const [currentGroupPage, setCurrentGroupPage] = useState(1);
  const itemsPerPage = 10;

  const [formData, setFormData] = useState({
    groupId: "",
    memberId: "",
    name: "",
    gender: "",
    dob: "",
    phone: "",
    address: "",
    dateRegistered: new Date().toISOString().split("T")[0],
  });

  // Fetch groups on component mount
  useEffect(() => {
    const fetchGroups = async () => {
      try {
        const data = await getGroups();
        setGroups(data);
      } catch (error) {
        console.error("Error fetching groups:", error);
      }
    };
    fetchGroups();
  }, []);

  const [groupFormData, setGroupFormData] = useState({
    number: "",
    name: "",
  });

  // Generate next member ID
  const generateMemberId = () => {
    if (mockMembers.length === 0) return "MID001";
    const lastId = mockMembers[mockMembers.length - 1].id;
    const num = parseInt(lastId.replace("MID", "")) + 1;
    return `MID${num.toString().padStart(3, "0")}`;
  };

  // Generate next group number
  // const generateGroupNumber = () => {
  //   if (groups.length === 0) return "GRP001";
  //   const lastNum = groups[groups.length - 1].number;
  //   const num = parseInt(lastNum.replace("GRP", "")) + 1;
  //   return `GRP${num.toString().padStart(3, "0")}`;
  // };

  // Filter members based on search query
  const filteredMembers = mockMembers.filter((member) => {
    const matchesSearch = searchQuery
      ? member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        member.phone.includes(searchQuery) ||
        groups
          .find((g) => g.id === member.groupId)
          ?.name.toLowerCase()
          .includes(searchQuery.toLowerCase())
      : true;

    const matchesMemberId = memberIdFilter
      ? member.id.toLowerCase().includes(memberIdFilter.toLowerCase())
      : true;

    return matchesSearch && matchesMemberId;
  });

  // Pagination for members
  const memberPages = Math.ceil(filteredMembers.length / itemsPerPage);
  const paginatedMembers = filteredMembers.slice(
    (currentMemberPage - 1) * itemsPerPage,
    currentMemberPage * itemsPerPage,
  );

  // Pagination for groups
  const groupPages = Math.ceil(groups.length / itemsPerPage);
  const paginatedGroups = groups.slice(
    (currentGroupPage - 1) * itemsPerPage,
    currentGroupPage * itemsPerPage,
  );

  useEffect(() => {
    if (showForm && !editingMember) {
      setFormData((prev) => ({
        ...prev,
        memberId: generateMemberId(),
        status: "active",
      }));
    }
  }, [showForm, editingMember]);

  // useEffect(() => {
  //   if (showGroupForm && !editingGroup) {
  //     setGroupFormData((prev) => ({
  //       ...prev,
  //       number: generateGroupNumber(),
  //     }));
  //   }
  // }, [showGroupForm, editingGroup]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingMember) {
      console.log("Updating member:", formData);
      mockMembers = mockMembers.map((m) =>
        m.id === editingMember.id ? { ...m, ...formData } : m,
      );
      alert("Member updated successfully!");
    } else {
      console.log("Registering member:", formData);
      mockMembers.push({
        id: formData.memberId,
        groupId: formData.groupId,
        name: formData.name,
        gender: formData.gender,
        dob: formData.dob,
        phone: formData.phone,
        address: formData.address,
        dateRegistered: formData.dateRegistered,
        status: "active",
      });
      alert("Member registered successfully!");
    }
    setShowForm(false);
    setFormData({
      groupId: "",
      memberId: "",
      name: "",
      gender: "",
      dob: "",
      phone: "",
      address: "",
      dateRegistered: new Date().toISOString().split("T")[0],
    });
    setEditingMember(null);
  };

  const handleGroupSubmit = async (
    e: React.FormEvent,
    groupData: { name: string },
  ) => {
    e.preventDefault();
    try {
      if (editingGroup) {
        const updatedGroup = await updateGroup(editingGroup.id, groupData.name);
        setGroups(
          groups.map((g) => (g.id === updatedGroup.id ? updatedGroup : g)),
        );
      } else {
        const newGroup = await createGroup(groupData.name);
        setGroups([...groups, newGroup]);
      }
      setShowGroupForm(false);
      setGroupFormData({ number: "", name: "" });
      setEditingGroup(null);
    } catch (error) {
      console.error("Error saving group:", error);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleGroupChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    setGroupFormData({
      ...groupFormData,
      [e.target.name]: e.target.value,
    });
  };

  const handleEditMember = (member) => {
    setEditingMember(member);
    setFormData({
      groupId: member.groupId,
      memberId: member.id,
      name: member.name,
      gender: member.gender,
      dob: member.dob,
      phone: member.phone,
      address: member.address,
      dateRegistered: member.dateRegistered,
    });
    setShowForm(true);
  };

  const handleEditGroup = (group) => {
    setEditingGroup(group);
    setGroupFormData({
      number: group.number,
      name: group.name,
    });
    setShowGroupForm(true);
  };

  const handleDeleteMember = (memberId) => {
    if (confirm("Are you sure you want to delete this member?")) {
      mockMembers = mockMembers.filter((m) => m.id !== memberId);
      console.log("Deleted member:", memberId);
      alert("Member deleted successfully!");
    }
  };

  const handleDeleteGroup = async (groupId: string) => {
    if (confirm("Are you sure you want to delete this group?")) {
      try {
        await deleteGroup(groupId);
        setGroups(groups.filter((g) => g.id !== groupId));
        alert("Group deleted successfully!");
      } catch (error) {
        console.error("Error deleting group:", error);
        alert("Failed to delete group");
      }
    }
  };

  const getGroupName = (groupId) => {
    const group = groups.find((g) => g.id === groupId);
    return group ? `${group.number} - ${group.name}` : "Unassigned";
  };

  const getStatusColor = (status) => {
    return status === "active"
      ? "bg-green-100 text-green-800"
      : "bg-gray-100 text-gray-800";
  };

  const getMemberCount = (groupId) => {
    return mockMembers.filter((m) => m.groupId === groupId).length;
  };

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
                  onEdit={handleEditMember}
                  onDelete={handleDeleteMember}
                  onPageChange={setCurrentMemberPage}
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
                  onEdit={handleEditGroup}
                  onDelete={handleDeleteGroup}
                  onPageChange={setCurrentGroupPage}
                  getMemberCount={getMemberCount}
                />
              </div>
            </div>
          </>
        ) : showGroupForm ? (
          <GroupForm
            groupFormData={groupFormData}
            isEditing={!!editingGroup}
            onCancel={() => setShowGroupForm(false)}
            onSubmit={handleGroupSubmit}
            onChange={handleGroupChange}
          />
        ) : (
          <MemberForm
            formData={formData}
            groups={groups}
            isEditing={!!editingMember}
            onCancel={() => setShowForm(false)}
            onSubmit={handleSubmit}
            onChange={handleChange}
          />
        )}
      </div>
    </Layout>
  );
};

export default MemberManagement;
