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
    groupId?: number;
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