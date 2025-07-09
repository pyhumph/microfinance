import axios from 'axios';
import type { Loan, Member, EnhancedLoanFormData, RepaymentScheduleItem } from '../types';

const API_BASE_URL = 'http://localhost:8080/api';

const loanApi = axios.create({
  baseURL: API_BASE_URL,
  timeout: 5000,
  headers: {
    "Content-Type": "application/json",
  },
});

loanApi.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.code === "ERR_NETWORK") {
      console.error("Network error - is the backend running?");
      throw new Error("Cannot connect to server. Please check your network and ensure the backend is running.");
    }
    throw error;
  }
);

export const fetchLoans = async (): Promise<Loan[]> => {
  const response = await loanApi.get('/loans');
  return response.data.data || [];
};

export const fetchMemberDetails = async (memberId: string): Promise<Member> => {
  const response = await loanApi.get(`/members/${memberId}`);
  return response.data;
};

export const createLoan = async (loanData: {
  member_id: string;
  member_name: string;
  member_phone: string;
  principal_amount: number;
  interest_rate?: number;
  loan_issued_date: string;
  issued_by: string;
  repayment_start_date: string;
  reason?: string;
}): Promise<Loan> => {
  const response = await loanApi.post('/loans', loanData);
  return response.data.data.loan;
};

export const deleteLoan = async (loanId: string): Promise<void> => {
  await loanApi.delete(`/loans/${loanId}`);
};

export const getLoanById = async (loanId: string): Promise<Loan> => {
  const response = await loanApi.get(`/loans/${loanId}`);
  return response.data.data;
};

export const getRepaymentSchedule = async (loanId: string): Promise<RepaymentScheduleItem[]> => {
  const response = await loanApi.get(`/loans/${loanId}/repayment-schedule`);
  return response.data.data;
};

export const updateLoanStatus = async (loanId: string, status: 'active' | 'completed'): Promise<Loan> => {
  const response = await loanApi.patch(`/loans/${loanId}/status`, { status });
  return response.data.data;
};

