// components/members/MembersTable.tsx
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/Table";
import { Button } from "../ui/Button";
import { Badge } from "../ui/Badge";
import { ChevronLeft, ChevronRight, Edit, Trash2 } from "lucide-react";
import type { Member } from "../types/index";

interface MembersTableProps {
  members: Member[];
  currentPage: number;
  totalPages: number;
  onEdit: (member: Member) => void;
  onDelete: (memberId: number) => void;
  onPageChange: (page: number) => void;
  getGroupName: (groupId: number) => string;
  getStatusColor: (status: string) => string;
}

export const MembersTable = ({
  members,
  currentPage,
  totalPages,
  onEdit,
  onDelete,
  onPageChange,
  getGroupName,
  getStatusColor,
}: MembersTableProps) => {
  return (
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
          {members.map((member) => (
            <TableRow key={member.id}>
              <TableCell className="font-medium">{member.member_id}</TableCell>
              <TableCell>{member.name}</TableCell>
              <TableCell>
                <Badge variant="outline" className="capitalize">
                  {member.gender}
                </Badge>
              </TableCell>
              <TableCell>
                {member.group ? getGroupName(member.group.id) : "Unassigned"}
              </TableCell>
              <TableCell>{member.phone}</TableCell>
              <TableCell>
                {new Date(member.createdAt || "").toLocaleDateString()}
              </TableCell>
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
                    onClick={() => onEdit(member)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onDelete(member.id)}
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