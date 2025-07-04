import axios from 'axios';
import type { Loan, LoanStatement, PaymentRecord } from '../types';

const API_BASE_URL = 'http://localhost:8080/api';

export const fetchLoanStatements = async (): Promise<Loan[]> => {
  const response = await axios.get(`${API_BASE_URL}/loans/statements`);
  return response.data;
};

export const fetchLoanStatementDetail = async (loanId: number): Promise<LoanStatement> => {
  const response = await axios.get(`${API_BASE_URL}/loans/${loanId}/statement`);
  return response.data;
};

export const updatePaymentRecord = async (
  loanId: number,
  weekNumber: number,
  amountPaid: number
): Promise<PaymentRecord> => {
  const response = await axios.put(
    `${API_BASE_URL}/loans/${loanId}/payments/${weekNumber}`,
    { amount_paid: amountPaid }
  );
  return response.data;
};