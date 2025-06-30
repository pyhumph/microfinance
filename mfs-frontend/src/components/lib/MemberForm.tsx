import { Button } from "../ui/Button";
import { ArrowLeft, Save } from "lucide-react";

interface MemberFormProps {
  formData: {
    groupId: string;
    memberId: string;
    name: string;
    gender: string;
    dob: string;
    phone: string;
    address: string;
    dateRegistered: string;
  };
  groups: Array<{ id: string; number: string; name: string }>;
  isEditing: boolean;
  onCancel: () => void;
  onSubmit: (e: React.FormEvent) => void;
  onChange: (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => void;
}

export const MemberForm = ({
  formData,
  groups,
  isEditing,
  onCancel,
  onSubmit,
  onChange,
}: MemberFormProps) => {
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
            {isEditing ? "Edit Member" : "Register New Member"}
          </span>
        </div>
        <h1 className="text-2xl font-bold text-gray-900">
          {isEditing ? "Edit Member" : "Register New Member"}
        </h1>
      </div>

      <form onSubmit={onSubmit} className="space-y-6">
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
              onChange={onChange}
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
              onChange={onChange}
            >
              <option value="">Select Group</option>
              {groups.map((group) => (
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
              onChange={onChange}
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
              onChange={onChange}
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
              onChange={onChange}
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
              onChange={onChange}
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
              onChange={onChange}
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
              onChange={onChange}
            />
          </div>
        </div>

        <div className="flex justify-end space-x-4 pt-6 border-t">
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" className="flex items-center">
            <Save className="h-4 w-4 mr-2" />
            {isEditing ? "Update Member" : "Register Member"}
          </Button>
        </div>
      </form>
    </div>
  );
};
