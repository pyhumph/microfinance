import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { api } from "../components/lib/utils";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/ui/Table";
import { Button } from "../components/ui/Button";
import { Badge } from "../components/ui/Badge";
import { getToken, getUser, getUserRole, getUserName, getIsAuthenticated, setToken, setUser, setUserRole, setUserName, setIsAuthenticated, clearAuthData } from "../utils/cookieUtils";


interface RepaymentRow {
  week_number: number;
  due_date: string;
  amount_due: number;
  amount_paid: number;
  remaining_amount: number;
  status: string;
}

export default function RepaymentSchedulePage() {
  const { loanId } = useParams();
  const navigate = useNavigate();
  const [schedule, setSchedule] = useState<RepaymentRow[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const userRole = getUserRole() || "loan-officer";

  useEffect(() => {
    if (loanId) {
      fetchSchedule();
    }
    // eslint-disable-next-line
  }, [loanId]);

  const fetchSchedule = async () => {
    setIsLoading(true);
    try {
      const res = await api.get(`/api/loans/${loanId}/repayment-schedule`);
      const data = res.data;
      if (data.success) {
        setSchedule(data.data);
        setError(null);
      } else {
        setError(data.message || "Failed to fetch schedule");
      }
    } catch (err) {
      setError("Failed to fetch schedule");
    } finally {
      setIsLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    if (typeof amount !== "number") return "";
    return Number.isInteger(amount)
      ? `Tsh ${amount.toLocaleString()}`
      : `Tsh ${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const formatDate = (dateString: string) => {
    const d = new Date(dateString);
    return d.toLocaleDateString("en-GB");
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "paid":
        return (
          <Badge className="bg-green-100 text-green-800 border-green-200">
            Paid
          </Badge>
        );
      case "overdue":
        return (
          <Badge className="bg-red-100 text-red-800 border-red-200">
            Overdue
          </Badge>
        );
      case "pending":
        return (
          <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">
            Pending
          </Badge>
        );
      default:
        return <Badge>{status}</Badge>;
    }
  };

  return (

      <div className="max-w-4xl mx-auto py-8">
        <div className="flex items-center mb-6">
          <Button
            onClick={() => navigate(-1)}
            variant="outline"
            className="mr-4"
          >
            Back
          </Button>
          <h1 className="text-2xl font-bold">Repayment Schedule</h1>
        </div>
        {isLoading ? (
          <div className="text-center py-8">Loading schedule...</div>
        ) : error ? (
          <div className="text-center text-red-500 py-8">{error}</div>
        ) : (
          <div className="border rounded-lg overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-center">Week</TableHead>
                  <TableHead className="text-center">Due Date</TableHead>
                  <TableHead className="text-center">Amount Due</TableHead>
                  <TableHead className="text-center">Amount Paid</TableHead>
                  <TableHead className="text-center">
                    Remaining Amount
                  </TableHead>
                  <TableHead className="text-center">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {schedule.map((row) => (
                  <TableRow key={row.week_number}>
                    <TableCell className="text-center">
                      {row.week_number}
                    </TableCell>
                    <TableCell className="text-center">
                      {formatDate(row.due_date)}
                    </TableCell>
                    <TableCell className="text-center">
                      {formatCurrency(row.amount_due)}
                    </TableCell>
                    <TableCell className="text-center">
                      {formatCurrency(row.amount_paid)}
                    </TableCell>
                    <TableCell className="text-center">
                      {formatCurrency(row.remaining_amount)}
                    </TableCell>
                    <TableCell className="text-center">
                      {getStatusBadge(row.status)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
              </div>
  );
} 

