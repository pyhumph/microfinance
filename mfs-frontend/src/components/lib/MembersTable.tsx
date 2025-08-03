// // components/members/MembersTable.tsx
// import {
//   Table,
//   TableBody,
//   TableCell,
//   TableHead,
//   TableHeader,
//   TableRow,
// } from "../ui/Table";
// import { Button } from "../ui/Button";
// import { Badge } from "../ui/Badge";
// import { ChevronLeft, ChevronRight, Edit, Trash2 } from "lucide-react";
// import type { Member } from "../types/index";

// interface MembersTableProps {
//   members: Member[];
//   currentPage: number;
//   totalPages: number;
//   onEdit: (member: Member) => void;
//   onDelete: (memberId: number) => void;
//   onPageChange: (page: number) => void;
//   getGroupName: (groupId: number) => string;
//   getStatusColor: (status: string) => string;
// }

// export const MembersTable = ({
//   members,
//   currentPage,
//   totalPages,
//   onEdit,
//   onDelete,
//   onPageChange,
//   getGroupName,
//   getStatusColor,
// }: MembersTableProps) => {
//   return (
//     <div className="overflow-x-auto">
//       <Table>
//         <TableHeader>
//           <TableRow>
//             <TableHead>Member No</TableHead>
//             <TableHead>Member Name</TableHead>
//             <TableHead>Gender</TableHead>
//             <TableHead>Group</TableHead>
//             <TableHead>Phone</TableHead>
//             <TableHead>Date Of Birth</TableHead>
//             <TableHead>Status</TableHead>
//             <TableHead>Actions</TableHead>
//           </TableRow>
//         </TableHeader>
//         <TableBody>
//           {members.map((member) => (
//             <TableRow key={member.id}>
//               <TableCell className="font-medium">{member.member_id}</TableCell>
//               <TableCell>{member.name}</TableCell>
//               <TableCell>
//                 <Badge variant="outline" className="capitalize">
//                   {member.gender}
//                 </Badge>
//               </TableCell>
//               <TableCell>
//                 {member.group ? getGroupName(member.group.id) : "Unassigned"}
//               </TableCell>
//               <TableCell>{member.phone}</TableCell>
//               <TableCell>
//                 {new Date(member.createdAt || "").toLocaleDateString()}
//               </TableCell>
//               <TableCell>
//                 <Badge className={getStatusColor(member.status)}>
//                   {member.status}
//                 </Badge>
//               </TableCell>
//               <TableCell>
//                 <div className="flex space-x-2">
//                   <Button
//                     variant="ghost"
//                     size="sm"
//                     onClick={() => onEdit(member)}
//                   >
//                     <Edit className="h-4 w-4" />
//                   </Button>
//                   <Button
//                     variant="ghost"
//                     size="sm"
//                     onClick={() => onDelete(member.id)}
//                   >
//                     <Trash2 className="h-4 w-4 text-red-500" />
//                   </Button>
//                 </div>
//               </TableCell>
//             </TableRow>
//           ))}
//         </TableBody>
//       </Table>
//       {totalPages > 1 && (
//         <div className="flex items-center justify-between mt-4">
//           <Button
//             variant="outline"
//             size="sm"
//             onClick={() => onPageChange(currentPage - 1)}
//             disabled={currentPage === 1}
//           >
//             <ChevronLeft className="h-4 w-4 mr-1" />
//             Previous
//           </Button>
//           <div className="text-sm text-gray-600">
//             Page {currentPage} of {totalPages}
//           </div>
//           <Button
//             variant="outline"
//             size="sm"
//             onClick={() => onPageChange(currentPage + 1)}
//             disabled={currentPage === totalPages}
//           >
//             Next
//             <ChevronRight className="h-4 w-4 ml-1" />
//           </Button>
//         </div>
//       )}
//     </div>
//   );
// };

// src/components/lib/MembersTable.tsx
import type { Member } from "../types/index";

interface MembersTableProps {
  members: Member[];
  currentPage: number;
  totalPages: number;
  onEdit: (member: Member) => void;
  onDelete: (id: number) => void;
  onPageChange: (page: number) => void;
  getGroupName: (groupId: number | null) => string;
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
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Member ID
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Name
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Phone
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Group
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Status
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {members.length > 0 ? (
            members.map((member) => (
              <tr key={member.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {member.member_id}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {member.name}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {member.phone}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {getGroupName(member.groupId)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span
                    className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(
                      member.status
                    )}`}
                  >
                    {member.status}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <button
                    onClick={() => onEdit(member)}
                    className="text-blue-600 hover:text-blue-900 mr-4"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => onDelete(member.id)}
                    className="text-red-600 hover:text-red-900"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td
                colSpan={6}
                className="px-6 py-4 text-center text-sm text-gray-500"
              >
                No members found
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {/* Pagination controls */}
      {totalPages > 1 && (
        <div className="flex justify-between items-center mt-4">
          <button
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="px-4 py-2 border rounded-md disabled:opacity-50"
          >
            Previous
          </button>
          <span>
            Page {currentPage} of {totalPages}
          </span>
          <button
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="px-4 py-2 border rounded-md disabled:opacity-50"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};
