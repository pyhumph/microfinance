import React, { useState, useEffect } from "react";
import Layout from "../components/common/Layout";
import {
  Save,
  ArrowLeft,
  Plus,
  Edit,
  Trash2,
  Users,
  Search,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/ui/Table";
import { Button } from "../components/ui/Button";
import { Badge } from "../components/ui/Badge";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "../components/ui/Select";

// Mock data for groups and members
let mockGroups = [
  { id: "1", number: "GRP001", name: "Sunrise Group" },
  { id: "2", number: "GRP002", name: "Harvest Group" },
  { id: "3", number: "GRP003", name: "Prosperity Group" },
];

let mockMembers = [
  {
    id: "MID001",
    groupId: "1",
    name: "Jane Doe",
    gender: "female",
    dob: "1985-05-15",
    phone: "+255123456789",
    address: "123 Main St, Dar es Salaam",
    dateRegistered: "2023-01-15",
    status: "active",
  },
  {
    id: "MID002",
    groupId: "2",
    name: "John Smith",
    gender: "male",
    dob: "1990-08-22",
    phone: "+255987654321",
    address: "456 Market Ave, Arusha",
    dateRegistered: "2023-02-20",
    status: "active",
  },
  {
    id: "MID003",
    groupId: "1",
    name: "Mary Johnson",
    gender: "female",
    dob: "1988-11-30",
    phone: "+255555123456",
    address: "789 Hill Rd, Mwanza",
    dateRegistered: "2023-03-10",
    status: "active",
  },
];

const MemberManagement = () => {
  const userRole = localStorage.getItem("userRole") || "admin";
  const [showForm, setShowForm] = useState(false);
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
  const generateGroupNumber = () => {
    if (mockGroups.length === 0) return "GRP001";
    const lastNum = mockGroups[mockGroups.length - 1].number;
    const num = parseInt(lastNum.replace("GRP", "")) + 1;
    return `GRP${num.toString().padStart(3, "0")}`;
  };

  // Filter members based on search query
  const filteredMembers = mockMembers.filter((member) => {
    const matchesSearch = searchQuery
      ? member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        member.phone.includes(searchQuery) ||
        mockGroups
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
  const groupPages = Math.ceil(mockGroups.length / itemsPerPage);
  const paginatedGroups = mockGroups.slice(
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

  useEffect(() => {
    if (showGroupForm && !editingGroup) {
      setGroupFormData((prev) => ({
        ...prev,
        number: generateGroupNumber(),
      }));
    }
  }, [showGroupForm, editingGroup]);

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

  const handleGroupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingGroup) {
      console.log("Updating group:", groupFormData);
      mockGroups = mockGroups.map((g) =>
        g.id === editingGroup.id ? { ...g, ...groupFormData } : g,
      );
      alert("Group updated successfully!");
    } else {
      console.log("Creating group:", groupFormData);
      mockGroups.push({
        id: `G${mockGroups.length + 1}`,
        number: groupFormData.number,
        name: groupFormData.name,
      });
      alert("Group created successfully!");
    }
    setShowGroupForm(false);
    setGroupFormData({
      number: "",
      name: "",
    });
    setEditingGroup(null);
  };

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleGroupChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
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

  const handleDeleteGroup = (groupId) => {
    if (
      confirm(
        "Are you sure you want to delete this group? Members in this group will be unassigned.",
      )
    ) {
      mockGroups = mockGroups.filter((g) => g.id !== groupId);
      mockMembers = mockMembers.map((m) =>
        m.groupId === groupId ? { ...m, groupId: "" } : m,
      );
      console.log("Deleted group:", groupId);
      alert("Group deleted successfully!");
    }
  };

  const getGroupName = (groupId) => {
    const group = mockGroups.find((g) => g.id === groupId);
    return group ? `${group.number} - ${group.name}` : "Unassigned";
  };

  const getStatusColor = (status) => {
    return status === "active"
      ? "bg-green-100 text-green-800"
      : "bg-gray-100 text-gray-800";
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
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Member No</TableHead>
                        <TableHead>Member Name</TableHead>
                        <TableHead>Gender</TableHead>
                        <TableHead>Group</TableHead>
                        <TableHead>Phone</TableHead>
                        <TableHead>Date Registered</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {paginatedMembers.map((member) => (
                        <TableRow key={member.id}>
                          <TableCell className="font-medium">
                            {member.id}
                          </TableCell>
                          <TableCell>{member.name}</TableCell>
                          <TableCell>
                            <Badge variant="outline" className="capitalize">
                              {member.gender}
                            </Badge>
                          </TableCell>
                          <TableCell>{getGroupName(member.groupId)}</TableCell>
                          <TableCell>{member.phone}</TableCell>
                          <TableCell>{member.dateRegistered}</TableCell>
                          <TableCell>
                            <Badge className={getStatusColor(member.status)}>
                              {member.status}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex space-x-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleEditMember(member)}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDeleteMember(member.id)}
                              >
                                <Trash2 className="h-4 w-4 text-red-500" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
                {memberPages > 1 && (
                  <div className="flex items-center justify-between mt-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setCurrentMemberPage((prev) => Math.max(prev - 1, 1))
                      }
                      disabled={currentMemberPage === 1}
                    >
                      <ChevronLeft className="h-4 w-4 mr-1" />
                      Previous
                    </Button>
                    <div className="text-sm text-gray-600">
                      Page {currentMemberPage} of {memberPages}
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setCurrentMemberPage((prev) =>
                          Math.min(prev + 1, memberPages),
                        )
                      }
                      disabled={currentMemberPage === memberPages}
                    >
                      Next
                      <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white shadow rounded-lg overflow-hidden mt-8">
              <div className="p-6">
                <h2 className="text-lg font-semibold mb-4">
                  Groups ({mockGroups.length})
                </h2>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Group Number</TableHead>
                        <TableHead>Group Name</TableHead>
                        <TableHead>Members</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {paginatedGroups.map((group) => (
                        <TableRow key={group.id}>
                          <TableCell className="font-medium">
                            {group.number}
                          </TableCell>
                          <TableCell>{group.name}</TableCell>
                          <TableCell>
                            {
                              mockMembers.filter((m) => m.groupId === group.id)
                                .length
                            }
                          </TableCell>
                          <TableCell>
                            <div className="flex space-x-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleEditGroup(group)}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDeleteGroup(group.id)}
                              >
                                <Trash2 className="h-4 w-4 text-red-500" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
                {groupPages > 1 && (
                  <div className="flex items-center justify-between mt-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setCurrentGroupPage((prev) => Math.max(prev - 1, 1))
                      }
                      disabled={currentGroupPage === 1}
                    >
                      <ChevronLeft className="h-4 w-4 mr-1" />
                      Previous
                    </Button>
                    <div className="text-sm text-gray-600">
                      Page {currentGroupPage} of {groupPages}
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setCurrentGroupPage((prev) =>
                          Math.min(prev + 1, groupPages),
                        )
                      }
                      disabled={currentGroupPage === groupPages}
                    >
                      Next
                      <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </>
        ) : showGroupForm ? (
          <div className="bg-white shadow rounded-lg p-6">
            <div className="mb-6">
              <div className="flex items-center space-x-2 text-sm text-gray-500 mb-2">
                <ArrowLeft
                  className="h-4 w-4 cursor-pointer"
                  onClick={() => setShowGroupForm(false)}
                />
                <span
                  className="cursor-pointer"
                  onClick={() => setShowGroupForm(false)}
                >
                  Member Management
                </span>
                <span>/</span>
                <span className="text-gray-900">
                  {editingGroup ? "Edit Group" : "Create New Group"}
                </span>
              </div>
              <h1 className="text-2xl font-bold text-gray-900">
                {editingGroup ? "Edit Group" : "Create New Group"}
              </h1>
            </div>

            <form onSubmit={handleGroupSubmit} className="space-y-6">
              <div className="grid grid-cols-1 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Group Number
                  </label>
                  <input
                    type="text"
                    name="number"
                    required
                    readOnly
                    className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100"
                    value={groupFormData.number}
                    onChange={handleGroupChange}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Group Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    value={groupFormData.name}
                    onChange={handleGroupChange}
                    placeholder="e.g., Sunrise Group"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-4 pt-6 border-t">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowGroupForm(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" className="flex items-center">
                  <Save className="h-4 w-4 mr-2" />
                  {editingGroup ? "Update Group" : "Create Group"}
                </Button>
              </div>
            </form>
          </div>
        ) : (
          <div className="bg-white shadow rounded-lg p-6">
            <div className="mb-6">
              <div className="flex items-center space-x-2 text-sm text-gray-500 mb-2">
                <ArrowLeft
                  className="h-4 w-4 cursor-pointer"
                  onClick={() => setShowForm(false)}
                />
                <span
                  className="cursor-pointer"
                  onClick={() => setShowForm(false)}
                >
                  Member Management
                </span>
                <span>/</span>
                <span className="text-gray-900">
                  {editingMember ? "Edit Member" : "Register New Member"}
                </span>
              </div>
              <h1 className="text-2xl font-bold text-gray-900">
                {editingMember ? "Edit Member" : "Register New Member"}
              </h1>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Member No
                  </label>
                  <input
                    type="text"
                    name="memberId"
                    required
                    readOnly
                    className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100"
                    value={formData.memberId}
                    onChange={handleChange}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Group
                  </label>
                  <select
                    name="groupId"
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    value={formData.groupId}
                    onChange={handleChange}
                  >
                    <option value="">Select Group</option>
                    {mockGroups.map((group) => (
                      <option key={group.id} value={group.id}>
                        {group.number} - {group.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Full name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Gender
                  </label>
                  <select
                    name="gender"
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    value={formData.gender}
                    onChange={handleChange}
                  >
                    <option value="">Select Gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Date of Birth
                  </label>
                  <input
                    type="date"
                    name="dob"
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    value={formData.dob}
                    onChange={handleChange}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+255123456789"
                  />
                </div>

                <div className="md:col-span-1">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Address
                  </label>
                  <input
                    type="text"
                    name="address"
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="Complete address"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Date Registered
                  </label>
                  <input
                    type="date"
                    name="dateRegistered"
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    value={formData.dateRegistered}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-4 pt-6 border-t">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" className="flex items-center">
                  <Save className="h-4 w-4 mr-2" />
                  {editingMember ? "Update Member" : "Register Member"}
                </Button>
              </div>
            </form>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default MemberManagement;
