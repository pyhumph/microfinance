import { useState } from "react";
import { Button } from "../ui/Button";
import { ArrowLeft, Save } from "lucide-react";

interface GroupFormProps {
  groupFormData: {
    number: string;
    name: string;
  };
  isEditing: boolean;
  onCancel: () => void;
  onSubmit: (e: React.FormEvent, groupData: { name: string }) => Promise<void>;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export const GroupForm = ({
  groupFormData,
  isEditing,
  onCancel,
  onSubmit,
  onChange,
}: GroupFormProps) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await onSubmit(e, { name: groupFormData.name });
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
            {isEditing ? "Edit Group" : "Create New Group"}
          </span>
        </div>
        <h1 className="text-2xl font-bold text-gray-900">
          {isEditing ? "Edit Group" : "Create New Group"}
        </h1>
      </div>

      {error && (
        <div className="mb-4 p-4 bg-red-100 text-red-700 rounded-md">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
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
              onChange={onChange}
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
              onChange={onChange}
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
            className="flex items-center "
            disabled={isSubmitting}
          >
            <Save className="h-4 w-4 mr-2" />
            {isSubmitting
              ? "Processing..."
              : isEditing
                ? "Update Group"
                : "Submit"}
          </Button>
        </div>
      </form>
    </div>
  );
};
