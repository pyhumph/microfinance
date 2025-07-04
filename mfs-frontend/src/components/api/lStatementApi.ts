import axios from 'axios';
import type { PaymentRecord } from '../types';

const API_URL = 'http://localhost:8080/api';

export const updatePaymentRecord = async (
  loanId: number,
  weekNumber: number,
  amountPaid: number
): Promise<PaymentRecord> => {
  const response = await axios.put(
    `${API_URL}/loans/${loanId}/payments/${weekNumber}`,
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
    const response = await axios.post(`${API_URL}/payments`, data);
    return response.data;
  };
  
  export const getPaymentRecords = async (loanId: number) => {
    const response = await axios.get(`${API_URL}/payments?loan_id=${loanId}`);
    return response.data;
  };
  
  // Loan Statement API
  export const fetchLoanStatements = async () => {
    const response = await axios.get(`${API_URL}/loan-statements`);
    return response.data;
  };
  
  export const fetchLoanStatementDetail = async (loanNumber: string) => {
    const response = await axios.get(`${API_URL}/loan-statements/${loanNumber}`);
    return response.data;
  };