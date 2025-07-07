// components/members/MemberForm.tsx
import { useState, useEffect } from "react";
import { Button } from "../ui/Button";
import { ArrowLeft, Save } from "lucide-react";
import type { Group, Member } from "../types/index";
import { createMember, updateMember } from "../api/memberApi";

interface MemberFormProps {
  member?: Member | null;
  groups: Group[];
  onCancel: () => void;
  onSuccess: () => void;
}

export const MemberForm = ({
  member,
  groups,
  onCancel,
  onSuccess,
}: MemberFormProps) => {
  const [formData, setFormData] = useState({
    name: member?.name || "",
    gender: member?.gender || "",
    dob: member?.dob || "",
    phone: member?.phone || "",
    address: member?.address || "",
    groupId: member?.groupId || "",
    status: member?.status || "active",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
      });
    } else {
      setFormData({
        name: "",
        gender: "",
        dob: "",
        phone: "",
        address: "",
        groupId: "",
        status: "active",
      });
    }
  }, [member]);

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
        groupId: formData.groupId ? parseInt(formData.groupId) : undefined,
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

  return (
    <div className="bg-white shadow rounded-lg p-6">
      <div className="mb-6">
        <div className="flex items-center space-x-2 text-sm text-gray-500 mb-2">
          <ArrowLeft className="h-4 w-4 cursor-pointer" onClick={onCancel} />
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
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Member No
              </label>
              <input
                type="text"
                className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100"
                value={member.member_id}
                readOnly
              />
            </div>
          )}

          {/* <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Group
            </label>
            <select
              name="groupId"
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
              value={formData.groupId}
              onChange={handleChange}
            >
              <option value="">Select Group</option>
              {groups.map((group) => (
                <option key={group.id} value={group.id}>
                  {group.group_number} - {group.name}
                </option>
              ))}
            </select>
          </div> */}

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

          {/* <div>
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
          </div> */}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Registration Date
            </label>
            <input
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
    </div>
  );
};
