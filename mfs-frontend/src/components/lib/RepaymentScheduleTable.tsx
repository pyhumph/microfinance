import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/Table';
import { Button } from '../ui/Button';
import type { RepaymentScheduleItem } from '../types';
import { format } from 'date-fns';
import { generateRepaymentSchedulePDF } from './pdfGenerator';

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
  issuedBy
}: RepaymentScheduleTableProps) => {
  const formatCurrency = (amount: number) => {
    return `Tsh ${amount.toFixed(2)}`;
  };

  const formatDate = (dateString: string) => {
    return format(new Date(dateString), 'dd/MM/yyyy');
  };

  return (
    <div className="space-y-4">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold text-gray-900">Reycan Microfinance</h2>
        <h3 className="text-lg font-medium text-gray-700">Customer Repayment Schedule</h3>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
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

      <div className="flex justify-end">
        <Button 
          onClick={async () => {
            try {
              await generateRepaymentSchedulePDF({
                loanId,
                memberId,
                memberName,
                memberPhone,
                repaymentSchedule,
                principalAmount,
                totalRepayment,
                processingFee,
                issuedDate,
                issuedBy
              });
            } catch (error) {
              console.error('Error generating PDF:', error);
              alert('Failed to generate PDF. Please check if popups are blocked and try again.');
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
            {repaymentSchedule.map((item) => (
              <TableRow key={item.weekNo}>
                <TableCell className="text-center font-medium">
                  {item.weekNo}
                </TableCell>
                <TableCell className="text-center">
                  {formatDate(item.repaymentDate)}
                </TableCell>
                <TableCell className="text-center">
                  {formatCurrency(item.amountPaid)}
                </TableCell>
                <TableCell className="text-center">
                  {formatCurrency(item.remainingBalance)}
                </TableCell>
                <TableCell className="text-center font-medium">
                  {formatCurrency(item.totalAmount)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}; 