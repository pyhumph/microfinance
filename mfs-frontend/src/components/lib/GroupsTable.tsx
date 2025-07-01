import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/Table";
import { Button } from "../ui/Button";
import { ChevronLeft, ChevronRight, Edit, Trash2 } from "lucide-react";
import { useState } from "react";

interface Group {
  id: number;
  group_id: string;
  group_number: string;
  name: string;
}

interface GroupsTableProps {
  groups: Group[];
  currentPage: number;
  totalPages: number;
  onEdit: (group: Group) => void;
  onDelete: (id: number) => Promise<void>;
  onPageChange: (page: number) => void;
  getMemberCount: (groupId: number) => number;
}

export const GroupsTable = ({
  groups,
  currentPage,
  totalPages,
  onEdit,
  onDelete,
  onPageChange,
  getMemberCount,
}: GroupsTableProps) => {
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this group")) return;

    setDeletingId(id);
    try {
      await onDelete(id);
    } catch (error) {
      alert(error instanceof Error ? error.message : "Failed to delete group");
    } finally {
      setDeletingId(null);
    }
  };

  return (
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
          {groups.map((group) => (
            <TableRow key={group.id}>
              <TableCell className="font-medium">
                {group.group_number}
              </TableCell>
              <TableCell>{group.name}</TableCell>
              <TableCell>{getMemberCount(group.id)}</TableCell>
              <TableCell>
                <div className="flex space-x-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onEdit(group)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(group.id)}
                    disabled={deletingId === group.id}
                  >
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
          >
            <ChevronLeft className="h-4 w-4 mr-1" />
            Previous
          </Button>
          <div className="text-sm text-gray-600">
            Page {currentPage} of {totalPages}
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
          >
            Next
            <ChevronRight className="h-4 w-4 ml-1" />
          </Button>
        </div>
      )}
    </div>
  );
};
