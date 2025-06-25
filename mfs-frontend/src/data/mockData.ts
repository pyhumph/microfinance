export const mockMembers = [
  {
    id: 1,
    memberNumber: "M001",
    name: "John Doe",
    groupName: "Unity Group",
    joinDate: "2025-01-15",
  },
  {
    id: 2,
    memberNumber: "M002",
    name: "Jane Smith",
    groupName: "Progress Group",
    joinDate: "2025-02-20",
  },
  {
    id: 3,
    memberNumber: "M003",
    name: "Mike Davis",
    groupName: "Hope Group",
    joinDate: "2025-03-10",
  },
  {
    id: 4,
    memberNumber: "M004",
    name: "Sarah Brown",
    groupName: "Unity Group",
    joinDate: "2024-04-05",
  },
  {
    id: 5,
    memberNumber: "M005",
    name: "Tom Wilson",
    groupName: "Progress Group",
    joinDate: "2023-05-12",
  },
];

export const mockLoans = [
  {
    id: 1,
    loanNumber: "LN001",
    memberName: "John Doe",
    amount: 500000,
    disbursedDate: "2025-06-01",
    repaymentStartDate: "2025-07-01",
    status: "active" as const,
    reason: "Business expansion",
    issuedBy: "Admin User",
    duration: 12,
  },
  {
    id: 2,
    loanNumber: "LN002",
    memberName: "Jane Smith",
    amount: 350000,
    disbursedDate: "2024-07-15",
    repaymentStartDate: "2024-08-15",
    status: "completed" as const,
    reason: "Home renovation",
    issuedBy: "Loan Officer",
    duration: 6,
  },
  {
    id: 3,
    loanNumber: "LN003",
    memberName: "Mike Davis",
    amount: 795000,
    disbursedDate: "2023-08-20",
    repaymentStartDate: "2023-09-20",
    status: "overdue" as const,
    reason: "Medical expenses",
    issuedBy: "Admin User",
    duration: 18,
  },
  {
    id: 4,
    loanNumber: "LN004",
    memberName: "Sarah Brown",
    amount: 429000,
    disbursedDate: "2025-03-10",
    repaymentStartDate: "2025-03-10",
    status: "active" as const,
    reason: "Education fees",
    issuedBy: "Loan Officer",
    duration: 12,
  },
  {
    id: 5,
    loanNumber: "LN005",
    memberName: "Tom Wilson",
    amount: 671000,
    disbursedDate: "2023-10-01",
    repaymentStartDate: "2023-11-01",
    status: "pending" as const,
    reason: "Vehicle purchase",
    issuedBy: "Admin User",
    duration: 24,
  },
];

export const mockFormData = [
  {
    id: 1,
    formNumber: "F001",
    issuedTo: "John Doe",
    issuedBy: "Admin User",
    dateIssued: "2024-01-15",
    status: "issued" as const,
    formPrice: 10000,
    loanAmount: 50000,
    fileName: "loan_form_001.pdf",
  },
  {
    id: 2,
    formNumber: "F002",
    issuedTo: "Sarah Brown",
    issuedBy: "Loan Officer",
    dateIssued: "2024-01-20",
    status: "returned" as const,
    formPrice: 20000,
    loanAmount: 3000000,
    fileName: "loan_form_002.pdf",
  },
  {
    id: 3,
    formNumber: "F003",
    issuedTo: "Mike Davis",
    issuedBy: "Admin User",
    dateIssued: "2024-01-10",
    status: "expired" as const,
    formPrice: 10000,
    loanAmount: 150000,
    fileName: null,
  },
];

export const mockPayments = [
  {
    id: 1,
    memberName: "John Doe",
    amount: 458.33,
    paymentType: "normal" as const,
    collectionDate: "2024-01-25",
    collectedBy: "Loan Officer",
  },
  {
    id: 2,
    memberName: "Sarah Brown",
    amount: 916.66,
    paymentType: "double" as const,
    collectionDate: "2024-01-24",
    collectedBy: "Admin User",
  },
  {
    id: 3,
    memberName: "Mike Davis",
    amount: 687.5,
    paymentType: "advance" as const,
    collectionDate: "2024-01-23",
    collectedBy: "Loan Officer",
  },
  {
    id: 4,
    memberName: "Lisa Garcia",
    amount: 275,
    paymentType: "normal" as const,
    collectionDate: "2024-01-22",
    collectedBy: "Admin User",
  },
];

export const generatePaymentSchedule = (loan) => {
  const disbursedDate = new Date(loan.disbursedDate);
  const weeklyPayment = (loan.amount * 1.1) / loan.duration;
  const schedule = [];

  for (let week = 1; week <= loan.duration; week++) {
    const dueDate = new Date(disbursedDate);
    dueDate.setDate(disbursedDate.getDate() + week * 7);

    // Simulate some payments for demo purposes
    const isPaid = week <= 5 && loan.status !== "pending";
    const isOverdue = week === 6 && loan.status === "overdue";

    schedule.push({
      week,
      dueDate: dueDate.toISOString().split("T")[0],
      scheduledPayment: weeklyPayment,
      actualPayment: isPaid
        ? weeklyPayment
        : isOverdue
          ? weeklyPayment * 0.5
          : null,
      status: isPaid ? "paid" : isOverdue ? "overdue" : "pending",
    });
  }

  return schedule;
};

export const getDashboardStats = () => {
  const usersNotApproved = mockFormData.filter(
    (form) => form.status === "issued",
  ).length;
  const fullyPaidLoans = mockLoans.filter(
    (loan) => loan.status === "completed",
  ).length;
  const doublePayments = mockPayments.filter(
    (payment) => payment.paymentType === "double",
  ).length;
  const advancePayments = mockPayments.filter(
    (payment) => payment.paymentType === "advance",
  ).length;
  const totalAmountWithPenalties = mockPayments.reduce(
    (total, payment) => total + payment.amount,
    0,
  );

  return {
    usersNotApproved,
    fullyPaidLoans,
    doublePayments,
    advancePayments,
    totalAmountWithPenalties,
  };
};
