import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/Table";
import { Button } from "../ui/Button";
import type { RepaymentScheduleItem } from "../types";
import { format } from "date-fns";
import { generateRepaymentSchedulePDF } from "./pdfGenerator";

interface RepaymentScheduleTableProps {
  loanId: string;
  memberId: string;
  memberName: string;
  memberPhone: string;
  repaymentSchedule: RepaymentScheduleItem[];
  principalAmount: number;
  totalRepayment: number;
  processingFee: number;
  issuedDate: string;
  issuedBy: string;
  repaymentStartDate: string;
}

export const RepaymentScheduleTable = ({
  loanId,
  memberId,
  memberName,
  memberPhone,
  repaymentSchedule,
  principalAmount,
  totalRepayment,
  processingFee,
  issuedDate,
  issuedBy,
  repaymentStartDate,
}: RepaymentScheduleTableProps) => {
  const formatCurrency = (amount: number) => {
    if (typeof amount !== 'number') return '';
    return Number.isInteger(amount)
      ? `Tsh ${amount.toLocaleString()}`
      : `Tsh ${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const formatDate = (dateString: string) => {
    return format(new Date(dateString), "dd/MM/yyyy");
  };

  // Generate repayment dates based on repaymentStartDate
  const getScheduleWithDates = () => {
    if (!repaymentStartDate) return repaymentSchedule;
    const start = new Date(repaymentStartDate);
    return repaymentSchedule.map((item, idx) => ({
      ...item,
      repaymentDate: format(
        new Date(start.getTime() + idx * 7 * 24 * 60 * 60 * 1000),
        "yyyy-MM-dd",
      ),
    }));
  };
  const scheduleWithDates = getScheduleWithDates();

  return (
    <div className="space-y-4">
      <div className="text-center space-y-2 print:space-y-0 print:mb-2">
        <h2 className="text-2xl font-bold text-gray-900 print:text-base print:font-semibold">
          Reycan Microfinance
        </h2>
        <h3 className="text-lg font-medium text-gray-700 print:text-xs print:font-normal">
          Customer Repayment Schedule
        </h3>
      </div>

      {/* Details for screen only */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm print:hidden">
        <div>
          <span className="font-medium">Loan ID:</span> {loanId}
        </div>
        <div>
          <span className="font-medium">Member ID:</span> {memberId}
        </div>
        <div>
          <span className="font-medium">Member Name:</span> {memberName}
        </div>
        <div>
          <span className="font-medium">Phone Number:</span> {memberPhone}
        </div>
      </div>
      {/* Details for print only: just name and phone */}
      <div className="hidden print:grid print:grid-cols-2 print:gap-2 print:text-xs print:mb-2">
        <div>
          <span className="print:font-normal">Name:</span> {memberName}
        </div>
        <div>
          <span className="print:font-normal">Phone:</span> {memberPhone}
        </div>
      </div>

      <div className="flex justify-end">
        <Button
          onClick={async () => {
            try {
              await generateRepaymentSchedulePDF({
                loanId,
                memberId,
                memberName,
                memberPhone,
                repaymentSchedule: scheduleWithDates,
                principalAmount,
                totalRepayment,
                processingFee,
                issuedDate,
                issuedBy,
              });
            } catch (error) {
              console.error("Error generating PDF:", error);
              alert(
                "Failed to generate PDF. Please check if popups are blocked and try again.",
              );
            }
          }}
          variant="outline"
          size="sm"
        >
          Print Schedule
        </Button>
      </div>

      <div className="border rounded-lg overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-center">Week No</TableHead>
              <TableHead className="text-center">Repayment Date</TableHead>
              <TableHead className="text-center">Amount Paid</TableHead>
              <TableHead className="text-center">Remaining Balance</TableHead>
              <TableHead className="text-center">Total Amount</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {scheduleWithDates.map((item) => (
              <TableRow key={item.weekNo} className="divide-x divide-gray-800">
                <TableCell className="text-center font-medium">
                  {item.weekNo}
                </TableCell>
                <TableCell className="text-center">
                  {formatDate(item.repaymentDate)}
                </TableCell>
                <TableCell className="text-center">
                  {/* Amount Paid should be truly empty */}
                  {null}
                </TableCell>
                <TableCell className="text-center">
                  {/* Remaining Balance should be truly empty */}
                  {null}
                </TableCell>
                <TableCell className="text-center font-medium">
                  {/* Total Amount only for week one */}
                  {item.weekNo === 1 ? formatCurrency(item.totalAmount) : null}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};
