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
    groupId?: string;
    group?: {
      id: number;
      group_number: string;
      name: string;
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
    member_id: string;
    issued_to: string;
    issued_by: string;
    date_issued: string;
    form_price: number;
    loan_amount: number;
    status: 'issued' | 'returned' | 'expired';
    reason?: string;
  }
  
  export interface CreateFormData {
    member_id: string;
    loan_amount: string | number;
    reason?: string;
    issued_by?: string;
    date_issued?: string;
  }
  export type UpdateFormStatus = 'issued' | 'returned' | 'expired';


  export interface MemberOption {
    id: string;
    name: string;
  }