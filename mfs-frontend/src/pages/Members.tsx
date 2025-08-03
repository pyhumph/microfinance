import React, { useState, useCallback, useEffect } from "react";
import {
  Plus,
  Search,
  X,
  Trash2,
  UserPlus,
  ChevronLeft,
  ChevronRight,
  Calendar,
  Phone,
  MapPin,
  User,
} from "lucide-react";
import { useGroups } from "../components/hooks/useGroups";
import { useMembers } from "../components/hooks/useMember";
import type { Member } from "../components/types/index";
import { useToast } from "../components/ui/Toast";
import { getToken, getUser, getUserRole, getUserName, getIsAuthenticated, setToken, setUser, setUserRole, setUserName, setIsAuthenticated, clearAuthData } from "../utils/cookieUtils";

  getMembers,
  searchMembers,
  addMemberToGroup,
  createMember,
} from "../components/api/memberApi";

const MemberManagement = () => {
  const { toast } = useToast();
  const userRole = getUserRole() || "admin";
  const [showMemberModal, setShowMemberModal] = useState(false);
  const [showAddToGroupModal, setShowAddToGroupModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchSuggestions, setSearchSuggestions] = useState<Member[]>([]);
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [selectedMemberForGroup, setSelectedMemberForGroup] =
    useState<Member | null>(null);
  const [selectedGroupId, setSelectedGroupId] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [members, setMembers] = useState<Member[]>([]);
  const [filteredMembers, setFilteredMembers] = useState<Member[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  // Member form state
  const [memberFormData, setMemberFormData] = useState({
    member_id: "",
    name: "",
    phone: "",
    address: "",
    gender: "",
    dob: "",
    registrationDate: new Date().toISOString().split("T")[0],
  });

  const { groups } = useGroups();

  const { handleDeleteMember, getGroupName, getStatusColor } = useMembers({
    groups,
    searchQuery: "",
    memberIdFilter: "",
  });

  // Fetch members on component mount
  useEffect(() => {
    fetchMembers();
  }, []);

  // Filter members based on search query
  useEffect(() => {
    if (searchQuery) {
      const suggestions = members
        .filter(
          (member) =>
            member.member_id
              .toLowerCase()
              .includes(searchQuery.toLowerCase()) ||
            member.name.toLowerCase().includes(searchQuery.toLowerCase()),
        )
        .slice(0, 5);
      setSearchSuggestions(suggestions);
    } else {
      setSearchSuggestions([]);
    }
  }, [searchQuery, members]);

  const generateMemberId = () => {
    const lastMember = members.sort((a, b) => {
      const aNum = parseInt(a.member_id.replace("MID", ""));
      const bNum = parseInt(b.member_id.replace("MID", ""));
      return bNum - aNum;
    })[0];

    let nextNumber = 1;
    if (lastMember && lastMember.member_id) {
      const lastNumber = parseInt(lastMember.member_id.replace("MID", ""));
      if (!isNaN(lastNumber)) {
        nextNumber = lastNumber + 1;
      }
    }

    return `MID${nextNumber.toString().padStart(3, "0")}`;
  };

  const fetchMembers = async () => {
    setLoading(true);
    try {
      const data = await getMembers();
      // Sort by registrationDate descending (latest first)
      const sorted = data.sort((a, b) => new Date(b.registrationDate).getTime() - new Date(a.registrationDate).getTime());
      setMembers(sorted);
      setFilteredMembers(sorted);
    } catch (error) {
      console.error("Error fetching members:", error);
      setError("Failed to fetch members");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (selectedMember?: Member) => {
    if (selectedMember) {
      setSearchQuery(`${selectedMember.member_id} - ${selectedMember.name}`);
      setFilteredMembers([selectedMember]);
      setSearchSuggestions([]);
      setCurrentPage(1);
    } else if (searchQuery.trim()) {
      setLoading(true);
      try {
        const results = await searchMembers(searchQuery);
        setFilteredMembers(results);
        setCurrentPage(1);
      } catch (error) {
        console.error("Error searching members:", error);
        setError("Failed to search members");
      } finally {
        setLoading(false);
      }
    }
  };

  const clearSearch = () => {
    setSearchQuery("");
    setSearchSuggestions([]);
    setFilteredMembers(members);
    setCurrentPage(1);
  };

  const handleAddMember = async () => {
    try {
      // Validate form data
      if (
        !memberFormData.name ||
        !memberFormData.phone ||
        !memberFormData.address ||
        !memberFormData.gender ||
        !memberFormData.dob
      ) {
        toast({
          title: "Validation Error",
          description: "Please fill in all required fields",
          variant: "destructive",
        });
        return;
      }

      // Generate member ID
      const memberId = generateMemberId();

      // Create member data
      const newMemberData = {
        member_id: memberId,
        name: memberFormData.name,
        phone: memberFormData.phone,
        address: memberFormData.address,
        gender: memberFormData.gender,
        dob: memberFormData.dob,
        registrationDate: memberFormData.registrationDate,
        status: "active",
      };

      // Submit to API
      await createMember(newMemberData);

      // Refresh members from backend
      await fetchMembers();

      // Reset form
      setMemberFormData({
        member_id: "",
        name: "",
        phone: "",
        address: "",
        gender: "",
        dob: "",
        registrationDate: new Date().toISOString().split("T")[0],
      });
      setShowMemberModal(false);
      toast({
        title: "Success",
        description: "Member created successfully",
        variant: "default",
      });
    } catch (error) {
      console.error("Member creation error:", error);
      toast({
        title: "Error",
        description: `Failed to create member: ${error instanceof Error ? error.message : "Unknown error"}`,
        variant: "destructive",
      });
    }
  };

  const handleDelete = useCallback(
    async (id: number) => {
      try {
        await handleDeleteMember(id);
        await fetchMembers(); // Refresh the list
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to delete member",
        );
      }
    },
    [handleDeleteMember],
  );

  const handleAddToGroup = useCallback(async () => {
    if (!selectedMemberForGroup || !selectedGroupId) {
      setError("Please select both member and group");
      return;
    }

    try {
      await addMemberToGroup(
        selectedMemberForGroup.id,
        parseInt(selectedGroupId),
      );
      await fetchMembers(); // Refresh the list
      setShowAddToGroupModal(false);
      setSelectedMemberForGroup(null);
      setSelectedGroupId("");
    } catch {
      setError("Failed to add member to group");
    }
  }, [selectedMemberForGroup, selectedGroupId, fetchMembers]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  // Pagination
  const totalPages = Math.ceil(filteredMembers.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentMembers = filteredMembers.slice(startIndex, endIndex);

  return (
    <div className="min-h-screen bg-gray-50 p-2 sm:p-6">
        <div className="max-w-7xl mx-auto">
          {error && (
            <div className="mb-4 p-4 bg-red-100 text-red-700 rounded-md">
              {error}
            </div>
          )}

          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Member Management
            </h1>
            <p className="text-gray-600">
              Manage and track members
            </p>
          </div>

          {/* Controls */}
          <div className="bg-white rounded-lg shadow-sm mb-6 p-4 sm:p-6">
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 w-full">
              {/* Search */}
              <div className="flex items-center gap-4">
                <div className="relative">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <input
                      type="text"
                      placeholder="Search by Member ID or Name..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onKeyPress={(e) => e.key === "Enter" && handleSearch()}
                      className="pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent w-64"
                    />
                    {searchQuery && (
                      <button
                        onClick={clearSearch}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  {searchSuggestions.length > 0 && (
                    <div className="absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-lg mt-1 shadow-lg z-10">
                      {searchSuggestions.map((suggestion) => (
                        <div
                          key={suggestion.id}
                          onClick={() => handleSearch(suggestion)}
                          className="px-4 py-2 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0"
                        >
                          <div className="font-medium">
                            {suggestion.member_id}
                          </div>
                          <div className="text-sm text-gray-600">
                            {suggestion.name}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-4">
                <button
                  onClick={() => {
                    setEditingMember(null);
                    setShowMemberModal(true);
                  }}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
                >
                  <Plus className="h-4 w-4" />
                  Register Member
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
                        Member ID
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Full Name
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Phone Number
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Gender
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Birth Date
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Registration Date
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Address
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Group
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {currentMembers.map((member) => (
                      <tr key={member.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">
                          {member.member_id}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-gray-900">
                          {member.name}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-gray-900">
                          {member.phone}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-gray-900 capitalize">
                          {member.gender}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-gray-900">
                          {formatDate(member.dob)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-gray-900">
                          {formatDate(member.registrationDate)}
                        </td>
                        <td className="px-6 py-4 text-gray-900">
                          {member.address}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-gray-900">
                          {getGroupName(member.groupId || null)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span
                            className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(member.status)}`}
                          >
                            {member.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => {
                                setSelectedMemberForGroup(member);
                                setShowAddToGroupModal(true);
                              }}
                              className="text-green-600 hover:text-green-900 p-1 rounded hover:bg-green-50"
                              title="Add to Group"
                            >
                              <UserPlus className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(member.id)}
                              className="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-50"
                              title="Delete"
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
                  {Math.min(endIndex, filteredMembers.length)} of{" "}
                  {filteredMembers.length} results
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

          {/* Add to Group Modal */}
          {showAddToGroupModal && selectedMemberForGroup && (
            <div className="fixed inset-0 bg-gray-800/30 backdrop-blur-[1px] flex items-center justify-center z-50 p-4">
              <div className="bg-white/95 rounded-lg shadow-xl max-w-md w-full border border-blue-100/40">
                <div className="flex justify-between items-center border-b border-blue-100/40 p-4 bg-blue-50/80">
                  <h3 className="text-lg font-semibold text-blue-800">
                    Add Member to Group
                  </h3>
                  <button
                    onClick={() => {
                      setShowAddToGroupModal(false);
                      setSelectedMemberForGroup(null);
                      setSelectedGroupId("");
                    }}
                    className="text-blue-500 hover:text-blue-700"
                  >
                    <X className="h-6 w-6" />
                  </button>
                </div>
                <div className="p-4 bg-white/95">
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Member
                      </label>
                      <p className="text-gray-900 font-medium">
                        {selectedMemberForGroup.member_id} -{" "}
                        {selectedMemberForGroup.name}
                      </p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Select Group
                      </label>
                      <select
                        value={selectedGroupId}
                        onChange={(e) => setSelectedGroupId(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="">Select a group</option>
                        {groups.map((group) => (
                          <option key={group.id} value={group.id}>
                            {group.group_number} - {group.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="flex gap-3 mt-6">
                    <button
                      onClick={handleAddToGroup}
                      className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition-colors"
                      disabled={!selectedGroupId}
                    >
                      Add to Group
                    </button>
                    <button
                      onClick={() => {
                        setShowAddToGroupModal(false);
                        setSelectedMemberForGroup(null);
                        setSelectedGroupId("");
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

          {/* Member Form Modal */}
          {showMemberModal && (
            <div className="fixed inset-0 bg-gray-800/30 backdrop-blur-[1px] flex items-center justify-center z-50 p-4">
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
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Member ID (Auto-generated)
                        </label>
                        <div className="relative">
                          <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                          <input
                            type="text"
                            value={generateMemberId()}
                            className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-500 cursor-not-allowed"
                            disabled
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Full Name
                        </label>
                        <input
                          type="text"
                          value={memberFormData.name}
                          onChange={(e) =>
                            setMemberFormData({
                              ...memberFormData,
                              name: e.target.value,
                            })
                          }
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="Enter full name"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Phone Number
                        </label>
                        <div className="relative">
                          <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                          <input
                            type="tel"
                            value={memberFormData.phone}
                            onChange={(e) =>
                              setMemberFormData({
                                ...memberFormData,
                                phone: e.target.value,
                              })
                            }
                            className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="+255 XXX XXX XXX"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Gender
                        </label>
                        <select
                          value={memberFormData.gender}
                          onChange={(e) =>
                            setMemberFormData({
                              ...memberFormData,
                              gender: e.target.value,
                            })
                          }
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                          <option value="">Select gender</option>
                          <option value="male">Male</option>
                          <option value="female">Female</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Address
                      </label>
                      <div className="relative">
                        <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                        <input
                          type="text"
                          value={memberFormData.address}
                          onChange={(e) =>
                            setMemberFormData({
                              ...memberFormData,
                              address: e.target.value,
                            })
                          }
                          className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="Enter address"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Date of Birth
                        </label>
                        <div className="relative">
                          <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                          <input
                            type="date"
                            value={memberFormData.dob}
                            onChange={(e) =>
                              setMemberFormData({
                                ...memberFormData,
                                dob: e.target.value,
                              })
                            }
                            className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Registration Date
                        </label>
                        <div className="relative">
                          <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                          <input
                            type="date"
                            value={memberFormData.registrationDate}
                            onChange={(e) =>
                              setMemberFormData({
                                ...memberFormData,
                                registrationDate: e.target.value,
                              })
                            }
                            className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-3 mt-6">
                    <button
                      onClick={handleAddMember}
                      className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
                      disabled={
                        !memberFormData.name ||
                        !memberFormData.phone ||
                        !memberFormData.address ||
                        !memberFormData.gender ||
                        !memberFormData.dob
                      }
                    >
                      Save
                    </button>
                    <button
                      onClick={() => {
                        setShowMemberModal(false);
                        setEditingMember(null);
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
        </div>
      </div>
  );
};

export default MemberManagement;
