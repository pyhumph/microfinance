// components/groups/GroupForm.tsx
import { useState } from "react";
import { Button } from "../ui/Button";
import { ArrowLeft, Save } from "lucide-react";
import type { Group } from "../types";
import { createGroup, updateGroup } from "../api/groupApi";

interface GroupFormProps {
  group?: Group | null;
  onCancel: () => void;
  onSuccess: () => void;
}

export const GroupForm = ({ group, onCancel, onSuccess }: GroupFormProps) => {
  const [name, setName] = useState(group?.name || "");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      if (group) {
        await updateGroup(group.id, name);
      } else {
        await createGroup(name);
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
            {group ? "Edit Group" : "Create New Group"}
          </span>
        </div>
        <h1 className="text-2xl font-bold text-gray-900">
          {group ? "Edit Group" : "Create New Group"}
        </h1>
      </div>

      {error && (
        <div className="mb-4 p-4 bg-red-100 text-red-700 rounded-md">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 gap-6">
          {/* {group && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Group Number
              </label>
              <input
                type="text"
                className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100"
                value={group.group_number}
                readOnly
              />
            </div>
          )} */}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Group Name
            </label>
            <input
              type="text"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Sunrise Group"
            />
          </div>
        </div>

        <div className="flex justify-end space-x-4 pt-6 border-t">
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="outline"
            className="flex items-center"
            disabled={isSubmitting}
          >
            <Save className="h-4 w-4 mr-2" />
            {isSubmitting
              ? "Processing..."
              : group
                ? "Update Group"
                : "Create Group"}
          </Button>
        </div>
      </form>
    </div>
  );
};