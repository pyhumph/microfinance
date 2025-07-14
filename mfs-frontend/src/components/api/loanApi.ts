import { api } from "../lib/utils";
import type { Loan, Member, EnhancedLoanFormData, RepaymentScheduleItem } from '../types';

export const fetchLoans = async (): Promise<Loan[]> => {
  const response = await api.get('api/loans');
  return response.data.data || [];
};

export const fetchMemberDetails = async (memberId: string): Promise<Member> => {
  const response = await api.get(`api/members/${memberId}`);
  return response.data;
};

export const validateLoanDraft = async (data: { member_id: string }) => {
  const response = await api.post('api/loans/validate', data);
  return response.data;
};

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
  const response = await api.post('api/loans', data);
  return response.data;
};

export const getLoanDetails = async (loanId: string) => {
  const response = await api.get(`api/loans/${loanId}`);
  return response.data;
};

export const deleteLoan = async (loanId: string): Promise<void> => {
  await api.delete(`api/loans/${loanId}`);
};

export const getLoanById = async (loanId: string): Promise<Loan> => {
  const response = await api.get(`api/loans/${loanId}`);
  return response.data.data;
};

export const getRepaymentSchedule = async (loanId: string): Promise<RepaymentScheduleItem[]> => {
  const response = await api.get(`api/loans/${loanId}/repayment-schedule`);
  return response.data.data;
};

export const updateLoanStatus = async (loanId: string, status: 'active' | 'completed'): Promise<Loan> => {
  const response = await api.patch(`api/loans/${loanId}/status`, { status });
  return response.data.data;
};

export const getLoans = async () => {
  const response = await api.get('api/loans');
  return response.data;
};

export const getNextLoanId = async () => {
  const response = await api.get('api/loans/next-id');
  return response.data;
};

export const getActiveLoanForMember = async (memberId: string) => {
  const response = await api.get(`api/members/${memberId}/active-loan`);
  return response.data;
};

export const previewRepayment = async (payload: any) => {
  const response = await api.post('api/loans/repayments/preview', payload);
  return response.data;
};

export const submitRepayment = async (loanId: string, payload: any) => {
  const response = await api.post(`api/loans/${loanId}/repayments`, payload);
  return response.data;
};

