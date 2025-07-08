import { useState, useEffect } from "react";
import { Button } from "../ui/Button";
import { ArrowLeft, Save, Search, Users, X } from "lucide-react";
import type { Group, Member } from "../types/index";
import { createMember, updateMember } from "../api/memberApi";
import { mockGroups } from "../api/mockData";

interface MemberFormProps {
  member?: Member | null;
  groups?: Group[];
  onCancel: () => void;
  onSuccess: () => void;
}

export const MemberForm = ({
  member,
  groups = mockGroups,
  onCancel,
  onSuccess,
}: MemberFormProps) => {
  const [formData, setFormData] = useState({
    name: "",
    gender: "",
    dob: "",
    phone: "",
    address: "",
    groupId: "",
    status: "active",
    registrationDate: new Date().toISOString().split("T")[0],
  });

  const [showGroupAssignment, setShowGroupAssignment] = useState(false);
  const [groupSearchTerm, setGroupSearchTerm] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Initialize form data
  useEffect(() => {
    if (member) {
      setFormData({
        name: member.name,
        gender: member.gender,
        dob: member.dob,
        phone: member.phone,
        address: member.address,
        groupId: member.groupId?.toString() || "",
        status: member.status,
        registrationDate:
          member.registrationDate || new Date().toISOString().split("T")[0],
      });
    }
  }, [member]);

  const filteredGroups = groups.filter(
    (group) =>
      group.name.toLowerCase().includes(groupSearchTerm.toLowerCase()) ||
      group.group_number.toLowerCase().includes(groupSearchTerm.toLowerCase())
  );

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const memberData = {
        ...formData,
        groupId: formData.groupId ? parseInt(formData.groupId) : null,
      };

      if (member) {
        await updateMember(member.id, memberData);
      } else {
        await createMember(memberData);
      }
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGroupSelect = (groupId: string) => {
    setFormData((prev) => ({ ...prev, groupId }));
    setShowGroupAssignment(false);
  };

  const selectedGroupName = groups.find(
    (g) => g.id.toString() === formData.groupId
  )?.name;

  return (
    <div className="bg-white shadow rounded-lg p-6">
      <div className="mb-6">
        <div className="flex items-center space-x-2 text-sm text-gray-500 mb-2">
          <ArrowLeft
            className="h-4 w-4 cursor-pointer"
            onClick={onCancel}
            aria-label="Back"
          />
          <span className="cursor-pointer" onClick={onCancel}>
            Member Management
          </span>
          <span>/</span>
          <span className="text-gray-900">
            {member ? "Edit Member" : "Register New Member"}
          </span>
        </div>
        <h1 className="text-2xl font-bold text-gray-900">
          {member ? "Edit Member" : "Register New Member"}
        </h1>
      </div>

      {error && (
        <div className="mb-4 p-4 bg-red-100 text-red-700 rounded-md">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {member && (
            <div>
              <label
                htmlFor="memberId"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Member No
              </label>
              <input
                id="memberId"
                type="text"
                className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100"
                value={member.member_id}
                readOnly
              />
            </div>
          )}

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Group Assignment
            </label>
            {formData.groupId ? (
              <div className="flex items-center space-x-2">
                <span className="px-3 py-2 bg-blue-50 text-blue-800 rounded-md">
                  {selectedGroupName || "Unknown Group"}
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleGroupSelect("")}
                >
                  Change Group
                </Button>
              </div>
            ) : (
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={() => setShowGroupAssignment(true)}
              >
                <Users className="h-4 w-4 mr-2" />
                Assign to Group
              </Button>
            )}
          </div>

          <div>
            <label
              htmlFor="name"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Full Name
            </label>
            <input
              id="name"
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
            <label
              htmlFor="gender"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Gender
            </label>
            <select
              id="gender"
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
            <label
              htmlFor="dob"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Date of Birth
            </label>
            <input
              id="dob"
              type="date"
              name="dob"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
              value={formData.dob}
              onChange={handleChange}
            />
          </div>

          <div>
            <label
              htmlFor="phone"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Phone Number
            </label>
            <input
              id="phone"
              type="tel"
              name="phone"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
              value={formData.phone}
              onChange={handleChange}
              placeholder="+255123456789"
            />
          </div>

          <div className="md:col-span-2">
            <label
              htmlFor="address"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Address
            </label>
            <input
              id="address"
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
            <label
              htmlFor="registrationDate"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Registration Date
            </label>
            <input
              id="registrationDate"
              type="date"
              name="registrationDate"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
              value={formData.registrationDate}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="flex justify-end space-x-4 pt-6 border-t">
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button
            type="submit"
            className="flex items-center"
            disabled={isSubmitting}
          >
            <Save className="h-4 w-4 mr-2" />
            {isSubmitting
              ? "Processing..."
              : member
              ? "Update Member"
              : "Register Member"}
          </Button>
        </div>
      </form>

      {showGroupAssignment && (
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Select Group</h3>
              <button
                onClick={() => setShowGroupAssignment(false)}
                className="text-gray-500 hover:text-gray-700"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mb-4 relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search groups..."
                className="pl-10 w-full p-2 border border-gray-300 rounded-md"
                value={groupSearchTerm}
                onChange={(e) => setGroupSearchTerm(e.target.value)}
              />
            </div>

            <div className="max-h-60 overflow-y-auto">
              {filteredGroups.length > 0 ? (
                <ul className="space-y-2">
                  {filteredGroups.map((group) => (
                    <li key={group.id}>
                      <button
                        type="button"
                        className="w-full text-left p-2 hover:bg-blue-50 rounded-md"
                        onClick={() => handleGroupSelect(group.id.toString())}
                      >
                        <div className="font-medium">{group.name}</div>
                        <div className="text-sm text-gray-500">
                          {group.group_number}
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="text-center py-4 text-gray-500">
                  No groups found
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
