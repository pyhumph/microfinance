// types/index.ts
export interface Group {
  id: number;
  group_number: string;
  name: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Member {
  id: number;
  member_id: string;
  name: string;
  gender: string;
  dob: string;
  phone: string;
  address: string;
  status: string;
  registrationDate: string;
  groupId?: number;
  group?: {
    id: number;
    group_number: string;
    name: string;
    createdAt?: string;
    updatedAt?: string;
  };
}

export interface MemberFormData {
  groupId: string;
  memberId: string;
  name: string;
  gender: string;
  dob: string;
  phone: string;
  address: string;
  dateRegistered: string;
}

export interface GroupFormData {
  number: string;
  name: string;
}

export interface Form {
  id: number;
  form_number: string;
  full_name: string;
  phone_number: string;
  address: string;
  gender: "Male" | "Female";
  issued_by: string;
  date_issued: string;
  form_price: number;
  status: "issued" | "returned" | "expired" | "approved" | "rejected";
  reason?: string;
  status_date?: string;
  approved_by?: string;
  approved_date?: string;
  returned_date?: string;
  expired_date?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateFormData {
  full_name: string;
  phone_number: string;
  address: string;
  gender: "Male" | "Female" | "Other" | "";
  form_price: string | number;
  reason?: string;
  issued_by?: string;
  date_issued?: string;
  status?: "issued" | "returned" | "expired" | "approved" | "rejected";
}

export interface MemberFormData {
  groupId: string;
  memberId: string;
  name: string;
  gender: string;
  dob: string;
  phone: string;
  address: string;
  dateRegistered: string;
}

export interface GroupFormData {
  number: string;
  name: string;
}

export interface CreateFormData {
  full_name: string;
  phone_number: string;
  address: string;
  gender: "Male" | "Female" | "Other" | "";
  loan_amount: string | number;
  form_price: string | number;
  reason?: string;
  issued_by?: string;
}

export type UpdateFormStatus = {
  status: "issued" | "returned" | "expired" | "approved" | "rejected";
  reason?: string;
  approved_by?: string;
  approved_date?: string;
  returned_date?: string;
  expired_date?: string;
};

export interface GroupMember {
  id: number;
  member_id: string;
  name: string;
  groupId: string;
  group_name: string;
}

export interface MemberFormData {
  groupId: string;
  memberId: string;
  name: string;
  gender: string;
  dob: string;
  phone: string;
  address: string;
  dateRegistered: string;
}

export interface GroupFormData {
  number: string;
  name: string;
}

export interface MemberOption {
  id: string;
  name: string;
}

export interface Loan {
  id: number;
  loan_number: string;
  member_id: string;
  member_name: string;
  principal_amount: number;
  processing_fee: number;
  interest_rate: number;
  expected_payment: number;
  disbursed_date: string;
  repayment_start_date: string;
  duration_weeks: number;
  status: "pending" | "active" | "completed";
  issued_by: string;
  reason?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface LoanFormData {
  memberNumber: string;
  memberName: string;
  amount: string;
  reason: string;
  repaymentStartDate: string;
  processingFee: number;
  interest: number;
  totalPayment: number;
  paymentSchedule: PaymentScheduleItem[];
}

export interface EnhancedLoanFormData {
  loanId: string;
  memberId: string;
  memberName: string;
  memberPhone: string;
  memberAddress: string;
  principalAmount: number;
  interestRate: number;
  totalRepayment: number;
  processingFee: number;
  loanIssuedDate: string;
  issuedBy: string;
  repaymentStartDate: string;
  status: "active" | "completed";
  reason?: string;
  repaymentSchedule: RepaymentScheduleItem[];
}

export interface RepaymentScheduleItem {
  weekNo: number;
  repaymentDate: string;
  amountPaid: number;
  remainingBalance: number;
  totalAmount: number;
  status: "pending" | "paid" | "overdue";
}

export interface MemberSearchResult {
  id: string;
  name: string;
  phone: string;
  address: string;
  member_id: string;
}

export interface PaymentScheduleItem {
  week: number;
  date: string;
  amount: string;
}

export interface PaymentRecord {
  id: number;
  loan_id: number;
  week_number: number;
  due_date: string;
  amount_due: number;
  amount_paid: number;
  payment_date?: string;
  status: "pending" | "paid" | "overdue";
  collector_id?: string;
  collector_name?: string;
}

export interface LoanStatement {
  loan: Loan;
  payment_records: PaymentRecord[];
  total_paid: number;
  total_remaining: number;
  next_payment?: PaymentRecord;
}

export interface User {
  id: number;
  email: string;
  fullName: string;
  phone?: string;
  profile_picture?: string;
  isVerified?: boolean;
}
