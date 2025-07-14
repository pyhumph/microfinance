import { api } from "../lib/utils";
import type { PaymentRecord } from '../types';

export const updatePaymentRecord = async (
  loanId: number,
  weekNumber: number,
  amountPaid: number
): Promise<PaymentRecord> => {
  const response = await api.put(
    `api/loans/${loanId}/payments/${weekNumber}`,
    { amount_paid: amountPaid }
  );
  return response.data;
};

export const recordPayment = async (data: {
    loan_id: number;
    week_number: number;
    amount_paid: number;
    collector_id: string;
    collector_name: string;
  }) => {
    const response = await api.post("api/payments", data);
    return response.data;
  };
  
  export const getPaymentRecords = async (loanId: number) => {
  const response = await api.get(`api/payments/loan/${loanId}`);
  return response.data;
};
  
  // Loan Statement API
  export const fetchLoanStatements = async () => {
    const response = await api.get("api/loan-statements");
    return response.data;
  };
  
  export const fetchLoanStatementDetail = async (loanNumber: string) => {
    const response = await api.get(`api/loan-statements/${loanNumber}`);
    return response.data;
  };