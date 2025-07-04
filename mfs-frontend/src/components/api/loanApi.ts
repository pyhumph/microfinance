import axios from 'axios';
import type { Loan, Member } from '../types'; // Add this import


const API_BASE_URL = 'http://localhost:8080/api';


const groupsApi = axios.create({
  baseURL: API_BASE_URL,
  timeout: 5000,
  headers: {
    "Content-Type": "application/json",
  },
});

groupsApi.interceptors.response.use(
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
    const response = await axios.get(`${API_BASE_URL}/loans`);
  // Validate response data
  return response.data.map((loan: any) => ({
    ...loan,
    principal_amount: Number(loan.principal_amount) || 0,
    expected_payment: Number(loan.expected_payment) || 0,
    processing_fee: Number(loan.processing_fee) || 0
  }));
};

export const fetchMemberDetails = async (memberId: string): Promise<Member> => {
  const response = await axios.get(`${API_BASE_URL}/loans/member/${memberId}`);
  return response.data;
};

export const createLoan = async (loanData: {
  member_id: string;
  principal_amount: number;
  repayment_start_date: string;
  member_name?: string;
  reason?: string;
}): Promise<Loan> => {
  const response = await axios.post(`${API_BASE_URL}/loans`, loanData);
  return response.data;
};

export const deleteLoan = async (loanId: number): Promise<void> => {
  await axios.delete(`${API_BASE_URL}/loans/${loanId}`);
};

