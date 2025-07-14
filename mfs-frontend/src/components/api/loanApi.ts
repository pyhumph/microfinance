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

// Validate loan draft
export const validateLoanDraft = async (data: { member_id: string }) => {
  const response = await fetch('http://localhost:8080/api/loans/validate', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Validation failed');
  }
  
  return response.json();
};

// Create loan with guarantors
export const createLoan = async (data: {
  member_id: string;
  principal_amount: number;
  interest_rate: number;
  loan_issued_date: string;
  issued_by: string;
  repayment_start_date: string;
  reason: string;
  guarantors?: Array<{ name: string; address: string; phone: string }>;
}) => {
  const response = await fetch('http://localhost:8080/api/loans', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to create loan');
  }
  
  return response.json();
};

// Get loan details with repayment schedule
export const getLoanDetails = async (loanId: string) => {
  const response = await fetch(`http://localhost:8080/api/loans/${loanId}`);
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to fetch loan details');
  }
  
  return response.json();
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

// Get all loans
export const getLoans = async () => {
  const response = await fetch('http://localhost:8080/api/loans');
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to fetch loans');
  }
  return response.json();
};

// Get next loan ID preview
export const getNextLoanId = async () => {
  const response = await fetch('http://localhost:8080/api/loans/next-id');
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to get next loan ID');
  }
  return response.json();
};

// Fetch a member's active loan
export const getActiveLoanForMember = async (memberId: string) => {
  const response = await fetch(`http://localhost:8080/api/members/${memberId}/active-loan`);
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'No active loan for this member');
  }
  return response.json();
};

// Preview repayment
export const previewRepayment = async (payload: any) => {
  const response = await fetch('http://localhost:8080/api/repayments/preview', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to preview repayment');
  }
  return response.json();
};

// Submit repayment
export const submitRepayment = async (loanId: string, payload: any) => {
  const response = await fetch(`http://localhost:8080/api/loans/${loanId}/repayments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to submit repayment');
  }
  return response.json();
};

