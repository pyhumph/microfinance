import { useState, useEffect } from 'react';
import type { Loan, Member } from '../types';
import { 
  fetchLoans, 
  fetchMemberDetails, 
  createLoan, 
  deleteLoan 
} from '../api/loanApi';
import { 
  fetchLoanStatements, 
  fetchLoanStatementDetail,
  recordPayment
} from '../api/lStatementApi';

export const useLoans = () => {
  const [loans, setLoans] = useState<Loan[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadLoans = async () => {
    setIsLoading(true);
    try {
      const data = await fetchLoans();
      setLoans(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch loans');
    } finally {
      setIsLoading(false);
    }
  };

  const addLoan = async (loanData: {
    member_id: string;
    principal_amount: number;
    repayment_start_date: string;
    member_name?: string;
    reason?: string;
  }) => {
    setIsLoading(true);
    try {
      const newLoan = await createLoan(loanData);
      setLoans(prev => [newLoan, ...prev]);
      setError(null);
      return newLoan;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create loan';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const removeLoan = async (loanId: number) => {
    setIsLoading(true);
    try {
      await deleteLoan(loanId);
      setLoans(prev => prev.filter(loan => loan.id !== loanId));
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete loan');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const getMemberDetails = async (memberId: string): Promise<Member> => {
    try {
      return await fetchMemberDetails(memberId);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch member details';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  };

  const getActiveLoans = async () => {
    try {
      setIsLoading(true);
      const response = await fetchLoanStatements();
      return response.filter(loan => loan.status === 'active');
    } catch (err) {
      setError(err.message);
      return [];
    } finally {
      setIsLoading(false);
    }
  };

  const getLoanDetails = async (loanNumber: string) => {
    try {
      setIsLoading(true);
      return await fetchLoanStatementDetail(loanNumber);
    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  const collectPayment = async (paymentData) => {
    try {
      setIsLoading(true);
      await recordPayment(paymentData);
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setIsLoading(false);
    }
  };


  useEffect(() => {
    loadLoans();
  }, []);

  return {
    loans,
    isLoading,
    error,
    addLoan,
    removeLoan,
    getMemberDetails,
    loadLoans,
    getActiveLoans,
    getLoanDetails,
    collectPayment
  };
};