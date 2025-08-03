import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/Card";
import { Input } from "../components/ui/Input";
import { Label } from "../components/ui/Label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/ui/Table";
import { Badge } from "../components/ui/Badge";
import { Calendar, Users, FileText, DollarSign } from "lucide-react";
import { getMembers } from "../components/api/memberApi";
import { fetchLoans } from "../components/api/loanApi";
import { getForms } from "../components/api/formApi";
import { getToken, getUser, getUserRole, getUserName, getIsAuthenticated, setToken, setUser, setUserRole, setUserName, setIsAuthenticated, clearAuthData } from "../utils/cookieUtils";


const DailyRecords = () => {
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0],
  );
  const userRole = getUserRole() || "loan-officer";

  // Real data state
  const [registrations, setRegistrations] = useState<any[]>([]);
  const [loanApplications, setLoanApplications] = useState<any[]>([]);
  const [forms, setForms] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [membersRes, loansRes, formsRes] = await Promise.all([
          getMembers(),
          fetchLoans(),
          getForms(),
        ]);
        // Filter by selected date
        setRegistrations(membersRes.filter((m: any) => (m.createdAt || m.registrationDate)?.slice(0,10) === selectedDate));
        setLoanApplications(loansRes.filter((l: any) => l.loan_issued_date?.slice(0,10) === selectedDate));
        setForms(formsRes.filter((f: any) => f.date_issued?.slice(0,10) === selectedDate));
      } catch (err) {
        setRegistrations([]);
        setLoanApplications([]);
        setForms([]);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [selectedDate]);

  const totalCollected = 0;

  return (
    <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-900">Daily Records</h1>
          <div className="flex items-center gap-2">
            <Label htmlFor="date">Date:</Label>
            <Input
              id="date"
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-auto"
            />
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <Users className="h-8 w-8 text-blue-600" />
                <div>
                  <p className="text-sm text-gray-600">New Registrations</p>
                  <p className="text-2xl font-bold">
                    {registrations.length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <FileText className="h-8 w-8 text-green-600" />
                <div>
                  <p className="text-sm text-gray-600">Loan Applications</p>
                  <p className="text-2xl font-bold">
                    {loanApplications.length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <DollarSign className="h-8 w-8 text-purple-600" />
                <div>
                  <p className="text-sm text-gray-600">Total Collected</p>
                  <p className="text-2xl font-bold">Tsh 0.00</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <Calendar className="h-8 w-8 text-orange-600" />
                <div>
                  <p className="text-sm text-gray-600">Forms Processed</p>
                  <p className="text-2xl font-bold">{forms.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* New Registrations */}
        <Card>
          <CardHeader>
            <CardTitle>New Member Registrations</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Member Name</TableHead>
                  <TableHead>Group Name</TableHead>
                  <TableHead>Registration Time</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {registrations.map((registration) => (
                  <TableRow key={registration.id}>
                    <TableCell className="font-medium">
                      {registration.name}
                    </TableCell>
                    <TableCell>{registration.groupName}</TableCell>
                    <TableCell>{registration.time}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Payments Collected */}
        <Card>
          <CardHeader>
            <CardTitle>Payments Collected</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Member</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Payment Type</TableHead>
                  <TableHead>Time</TableHead>
                </TableRow>
              </TableHeader>
              {/* Payments table removed */}
            </Table>
          </CardContent>
        </Card>
      </div>
  );
};

export default DailyRecords;
