import React, { useState } from "react";
import Layout from "../components/common/Layout";
import { Calculator, DollarSign, Calendar, Percent } from "lucide-react";

const LoanCalculator = () => {
  const userRole = localStorage.getItem("userRole") || "admin";
  const [loanData, setLoanData] = useState({
    loanAmount: "",
    duration: "",
    interestRate: "",
    interval: "monthly",
  });
  const [calculation, setCalculation] = useState<any>(null);

  const calculateLoan = () => {
    const principal = parseFloat(loanData.loanAmount);
    const rate = parseFloat(loanData.interestRate) / 100;
    const duration = parseInt(loanData.duration);

    if (!principal || !rate || !duration) return;

    const totalInterest = principal * rate * (duration / 20);
    const totalAmount = principal + totalInterest;
    const monthlyPayment = totalAmount / duration;

    const installments = [];
    for (let i = 1; i <= duration; i++) {
      installments.push({
        installment: i,
        amount: monthlyPayment,
        date: new Date(
          Date.now() + i * 30 * 24 * 60 * 60 * 1000,
        ).toLocaleDateString(),
      });
    }

    setCalculation({
      principal,
      totalInterest,
      totalAmount,
      monthlyPayment,
      installments,
    });
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    setLoanData({
      ...loanData,
      [e.target.name]: e.target.value,
    });
  };

  const formatCurrency = (amount: number) => {
    if (typeof amount !== 'number') return '';
    return Number.isInteger(amount)
      ? `Tsh ${amount.toLocaleString()}`
      : `Tsh ${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  return (
    <Layout userRole={userRole}>
      <div className="max-w-6xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Loan Calculator</h1>
          <p className="text-gray-600">
            Calculate loan amounts, interest, and installment plans.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Input Form */}
          <div className="bg-white shadow rounded-lg p-6">
            <div className="flex items-center mb-4">
              <Calculator className="h-5 w-5 text-blue-500 mr-2" />
              <h2 className="text-lg font-semibold text-gray-900">
                Loan Parameters
              </h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Loan Amount (Tsh)
                </label>
                <div className="relative">
                  <h2 className="absolute left-2 top-1/2 transform -translate-y-1/2 h-5 w-4 text-gray-400">
                    Tsh{" "}
                  </h2>
                  <input
                    type="number"
                    name="loanAmount"
                    value={loanData.loanAmount}
                    onChange={handleChange}
                    className="pl-10 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="5000"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Duration (Weekly)
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="number"
                    name="duration"
                    value={loanData.duration}
                    onChange={handleChange}
                    className="pl-10 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="12"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Interest Rate (% per annum)
                </label>
                <div className="relative">
                  <Percent className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="number"
                    name="interestRate"
                    value={loanData.interestRate}
                    onChange={handleChange}
                    step="0.1"
                    className="pl-10 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="15.0"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Payment Interval
                </label>
                <select
                  name="interval"
                  value={loanData.interval}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="weekly">Weekly</option>
                </select>
              </div>

              <button
                onClick={calculateLoan}
                className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors"
              >
                Calculate Loan
              </button>
            </div>
          </div>

          {/* Results */}
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Calculation Results
            </h2>

            {calculation ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <p className="text-sm text-blue-600 font-medium">
                      Principal Amount
                    </p>
                    <p className="text-2xl font-bold text-blue-700">
                      {formatCurrency(calculation.principal)}
                    </p>
                  </div>
                  <div className="bg-green-50 p-4 rounded-lg">
                    <p className="text-sm text-green-600 font-medium">
                      Total Interest
                    </p>
                    <p className="text-2xl font-bold text-green-700">
                      {formatCurrency(calculation.totalInterest)}
                    </p>
                  </div>
                </div>

                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-600 font-medium">
                    Total Amount to Pay
                  </p>
                  <p className="text-3xl font-bold text-gray-900">
                    {formatCurrency(calculation.totalAmount)}
                  </p>
                </div>

                <div className="bg-purple-50 p-4 rounded-lg">
                  <p className="text-sm text-purple-600 font-medium">
                    Weekly Payment
                  </p>
                  <p className="text-2xl font-bold text-purple-700">
                    {formatCurrency(calculation.monthlyPayment)}
                  </p>
                </div>
              </div>
            ) : (
              <div className="text-center text-gray-500 py-8">
                <Calculator className="h-12 w-12 mx-auto mb-2 text-gray-300" />
                <p>Enter loan parameters and click calculate to see results</p>
              </div>
            )}
          </div>
        </div>

        {/* Installment Plan */}
        {calculation && (
          <div className="mt-6 bg-white shadow rounded-lg p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Installment Plan
            </h2>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Installment #
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Due Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Amount
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {calculation.installments
                    .slice(0, 12)
                    .map((installment: any) => (
                      <tr key={installment.installment}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {installment.installment}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {installment.date}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {formatCurrency(installment.amount)}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
            {calculation.installments.length > 12 && (
              <p className="text-sm text-gray-500 mt-2">
                Showing first 12 installments. Total:{" "}
                {calculation.installments.length} installments.
              </p>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default LoanCalculator;
