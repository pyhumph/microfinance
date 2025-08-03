import type { RepaymentScheduleItem } from '../types';

interface PDFData {
  loanId: string;
  memberId: string;
  memberName: string;
  memberPhone: string;
  repaymentSchedule: RepaymentScheduleItem[];
  principalAmount: number;
  totalRepayment: number;
  processingFee: number;
  issuedDate: string;
  issuedBy: string;
}

export const generateRepaymentSchedulePDF = async (data: PDFData) => {
  try {
    // Create a new window for printing
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      throw new Error('Popup blocked. Please allow popups for this site.');
    }

    // Generate HTML content for the PDF
    const htmlContent = generateHTMLContent(data);
    
    printWindow.document.write(htmlContent);
    printWindow.document.close();
    
    // Wait for content to load then print
    printWindow.onload = () => {
      printWindow.print();
      printWindow.close();
    };
    
  } catch (error) {
    console.error('Error generating PDF:', error);
    throw new Error('Failed to generate PDF. Please check if popups are blocked.');
  }
};

const formatCurrency = (amount: number) => {
  if (typeof amount !== 'number') return '';
  return Number.isInteger(amount)
    ? `Tsh ${amount.toLocaleString()}`
    : `Tsh ${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-GB');
};

const generateHTMLContent = (data: PDFData): string => {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Repayment Schedule - ${data.loanId}</title>
      <style>
        body {
          font-family: Arial, sans-serif;
          margin: 20px;
          line-height: 1.6;
        }
        .header {
          text-align: center;
          margin-bottom: 30px;
          border-bottom: 2px solid #333;
          padding-bottom: 20px;
        }
        .header h1 {
          margin: 0;
          font-size: 24px;
          color: #333;
        }
        .header h2 {
          margin: 10px 0 0 0;
          font-size: 18px;
          color: #666;
        }
        .loan-details {
          margin-bottom: 30px;
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
        }
        .detail-item {
          margin-bottom: 10px;
        }
        .detail-label {
          font-weight: bold;
          color: #333;
        }
        .detail-value {
          color: #666;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 20px;
        }
        th, td {
          border: 1px solid #ddd;
          padding: 8px;
          text-align: center;
        }
        th {
          background-color: #f5f5f5;
          font-weight: bold;
        }
        .footer {
          margin-top: 30px;
          text-align: center;
          font-size: 12px;
          color: #666;
          border-top: 1px solid #ddd;
          padding-top: 10px;
        }
        @media print {
          body { margin: 0; }
          .no-print { display: none; }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>Reycan Microfinance</h1>
        <h2>Customer Repayment Schedule</h2>
      </div>
      
      <div class="loan-details">
        <div class="detail-item">
          <span class="detail-label">Loan ID:</span>
          <span class="detail-value">${data.loanId}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">Member ID:</span>
          <span class="detail-value">${data.memberId}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">Member Name:</span>
          <span class="detail-value">${data.memberName}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">Phone Number:</span>
          <span class="detail-value">${data.memberPhone}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">Principal Amount:</span>
          <span class="detail-value">${formatCurrency(data.principalAmount)}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">Total Repayment:</span>
          <span class="detail-value">${formatCurrency(data.totalRepayment)}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">Processing Fee:</span>
          <span class="detail-value">${formatCurrency(data.processingFee)}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">Issued Date:</span>
          <span class="detail-value">${formatDate(data.issuedDate)}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">Issued By:</span>
          <span class="detail-value">${data.issuedBy}</span>
        </div>
      </div>
      
      <h3>Repayment Schedule</h3>
      <table>
        <thead>
          <tr>
            <th>Week No</th>
            <th>Repayment Date</th>
            <th>Amount Paid</th>
            <th>Remaining Balance</th>
            <th>Total Amount</th>
          </tr>
        </thead>
        <tbody>
          ${data.repaymentSchedule.map(item => `
            <tr>
              <td>${item.weekNo}</td>
              <td>${formatDate(item.repaymentDate)}</td>
              <td>${formatCurrency(item.amountPaid)}</td>
              <td>${formatCurrency(item.remainingBalance)}</td>
              <td>${formatCurrency(item.totalAmount)}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
      
      <div class="footer">
        <p>Generated on: ${new Date().toLocaleDateString()}</p>
        <p>Reycan Microfinance - Customer Repayment Schedule</p>
      </div>
    </body>
    </html>
  `;
}; 