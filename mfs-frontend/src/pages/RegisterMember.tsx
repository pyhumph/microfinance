import React, { useState } from "react";
import Layout from "../components/common/Layout";
import {
  Save,
  ArrowLeft,
  Plus,
  Edit,
  Trash2,
  Users,
  Search,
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

// Mock data for groups and members
const mockGroups = [
  { id: "1", number: "GRP001", name: "Sunrise Group" },
  { id: "2", number: "GRP002", name: "Harvest Group" },
  { id: "3", number: "GRP003", name: "Prosperity Group" },
];

const mockMembers = [
  {
    id: "1",
    groupId: "1",
    name: "Jane Doe",
    phone: "+255123456789",
    address: "123 Main St, Dar es Salaam",
    dateRegistered: "2023-01-15",
    status: "active",
  },
  {
    id: "2",
    groupId: "2",
    name: "John Smith",
    phone: "+255987654321",
    address: "456 Market Ave, Arusha",
    dateRegistered: "2023-02-20",
    status: "active",
  },
  {
    id: "3",
    groupId: "1",
    name: "Mary Johnson",
    phone: "+255555123456",
    address: "789 Hill Rd, Mwanza",
    dateRegistered: "2023-03-10",
    status: "inactive",
  },
];

const MemberManagement = () => {
  const userRole = localStorage.getItem("userRole") || "admin";
  const [showForm, setShowForm] = useState(false);
  const [showGroupForm, setShowGroupForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [editingMember, setEditingMember] = useState(null);
  const [editingGroup, setEditingGroup] = useState(null);

  const [formData, setFormData] = useState({
    groupId: "",
    name: "",
    phone: "",
    address: "",
    dateRegistered: new Date().toISOString().split("T")[0],
    status: "active",
  });

  const [groupFormData, setGroupFormData] = useState({
    number: "",
    name: "",
  });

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
    return matchesSearch;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingMember) {
      console.log("Updating member:", formData);
      alert("Member updated successfully!");
    } else {
      console.log("Registering member:", formData);
      alert("Member registered successfully!");
    }
    setShowForm(false);
    setFormData({
      groupId: "",
      name: "",
      phone: "",
      address: "",
      dateRegistered: new Date().toISOString().split("T")[0],
      status: "active",
    });
    setEditingMember(null);
  };

  const handleGroupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingGroup) {
      console.log("Updating group:", groupFormData);
      alert("Group updated successfully!");
    } else {
      console.log("Creating group:", groupFormData);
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
      name: member.name,
      phone: member.phone,
      address: member.address,
      dateRegistered: member.dateRegistered,
      status: member.status,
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
      console.log("Deleting member:", memberId);
      alert("Member deleted successfully!");
    }
  };

  const handleDeleteGroup = (groupId) => {
    if (
      confirm(
        "Are you sure you want to delete this group? Members in this group will be unassigned.",
      )
    ) {
      console.log("Deleting group:", groupId);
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

            <div className="mb-6">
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
            </div>

            <div className="bg-white shadow rounded-lg overflow-hidden mb-8">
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
                      {mockGroups.map((group) => (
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
              </div>
            </div>

            <div className="bg-white shadow rounded-lg overflow-hidden">
              <div className="p-6">
                <h2 className="text-lg font-semibold mt-4 flex items-center">
                  <Users className="h-5 w-5 mr-2" />
                  All Members ({filteredMembers.length})
                </h2>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Member Name</TableHead>
                        <TableHead>Group</TableHead>
                        <TableHead>Phone</TableHead>
                        <TableHead>Address</TableHead>
                        <TableHead>Date Registered</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredMembers.map((member) => (
                        <TableRow key={member.id}>
                          <TableCell className="font-medium">
                            {member.name}
                          </TableCell>
                          <TableCell>{getGroupName(member.groupId)}</TableCell>
                          <TableCell>{member.phone}</TableCell>
                          <TableCell className="max-w-xs truncate">
                            {member.address}
                          </TableCell>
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
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    value={groupFormData.number}
                    onChange={handleGroupChange}
                    placeholder="e.g., GRP001"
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
                    Member Name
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

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Status
                  </label>
                  <select
                    name="status"
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    value={formData.status}
                    onChange={handleChange}
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>

                <div className="md:col-span-2">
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
