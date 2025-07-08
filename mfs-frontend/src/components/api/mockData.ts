export interface Member {
  id: number;
  member_id: string;
  name: string;
  gender: string;
  dob: string;
  phone: string;
  address: string;
  groupId: number | null;
  status: "active" | "inactive";
  registrationDate: string;
}

export interface Group {
  id: number;
  group_number: string;
  name: string;
  description: string;
  created_at: string;
}

export const mockGroups: Group[] = [
  {
    id: 1,
    group_number: "GRP001",
    name: "Farmers Collective",
    description: "Group for local farmers",
    created_at: "2023-01-15",
  },
  {
    id: 2,
    group_number: "GRP002",
    name: "Women Entrepreneurs",
    description: "Support group for women in business",
    created_at: "2023-02-20",
  },
  {
    id: 3,
    group_number: "GRP003",
    name: "Youth Development",
    description: "Group for youth skills development",
    created_at: "2023-03-10",
  },
];

export const mockMembers: Member[] = [
  {
    id: 1,
    member_id: "MEM001",
    name: "John Doe",
    gender: "male",
    dob: "1985-05-15",
    phone: "+255123456789",
    address: "123 Main St, Dar es Salaam",
    groupId: 1,
    status: "active",
    registrationDate: "2023-01-20",
  },
  {
    id: 2,
    member_id: "MEM002",
    name: "Jane Smith",
    gender: "female",
    dob: "1990-08-22",
    phone: "+255987654321",
    address: "456 Market Rd, Arusha",
    groupId: 2,
    status: "active",
    registrationDate: "2023-02-25",
  },
  {
    id: 3,
    member_id: "MEM003",
    name: "Michael Johnson",
    gender: "male",
    dob: "1988-11-30",
    phone: "+255789123456",
    address: "789 Hill View, Mwanza",
    groupId: null,
    status: "active",
    registrationDate: "2023-03-15",
  },
];
