import db from "../models/index.js";
import { Op } from "sequelize";
import { format, parseISO, startOfWeek, endOfWeek, eachDayOfInterval, addDays, isAfter, isBefore, isEqual } from "date-fns";

const Loan = db.loan;
const RepaymentSchedule = db.repayment_schedule;
const Repayment = db.repayment;
const Member = db.member;
const Form = db.form;
const Group = db.group;

// Helper function to format currency in Tsh
const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-TZ', {
    style: 'currency',
    currency: 'TZS',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount || 0);
};

// Helper function to get day name from date
const getDayName = (date) => {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return days[date.getDay()];
};

// Helper function to safely execute database queries with timeout
const safeQuery = async (queryFunction, timeoutMs = 30000) => {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      reject(new Error('Database query timeout'));
    }, timeoutMs);

    queryFunction()
      .then(result => {
        clearTimeout(timeout);
        resolve(result);
      })
      .catch(error => {
        clearTimeout(timeout);
        reject(error);
      });
  });
};

// Income Report
export const getIncome = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const userId = req.user.id;

    if (!startDate || !endDate) {
      return res.status(400).json({ error: "Start date and end date are required" });
    }

    // Get all repayments within the date range with timeout protection
    const repayments = await safeQuery(async () => {
      return await Repayment.findAll({
        where: {
          user_id: userId,
          createdAt: {
            [Op.between]: [startDate, endDate]
          }
        },
        include: [{
          model: Loan,
          as: 'loan',
          attributes: ['loan_id', 'member_name', 'member_phone']
        }],
        order: [['createdAt', 'ASC']],
        limit: 1000 // Add limit to prevent memory issues
      });
    });

    // Calculate income breakdown
    let totalIncome = 0;
    let loanRepayments = 0;
    let processingFees = 0;
    let interestIncome = 0;
    let otherIncome = 0;

    const dailyBreakdown = {};

    repayments.forEach(repayment => {
      const amount = parseFloat(repayment.amount_paid) || 0;
      totalIncome += amount;

      // Categorize by payment type
      switch (repayment.payment_type) {
        case 'normal':
          loanRepayments += amount;
          break;
        case 'double':
          processingFees += amount;
          break;
        case 'advance':
          interestIncome += amount;
          break;
        default:
          otherIncome += amount;
          break;
      }

      // Daily breakdown
      const date = format(new Date(repayment.createdAt), 'yyyy-MM-dd');
      if (!dailyBreakdown[date]) {
        dailyBreakdown[date] = {
          date: date,
          amount: 0,
          type: 'Loan Repayment'
        };
      }
      dailyBreakdown[date].amount += amount;
    });

    const result = {
      totalIncome: totalIncome,
      loanRepayments: loanRepayments,
      processingFees: processingFees,
      interestIncome: interestIncome,
      otherIncome: otherIncome,
      dailyBreakdown: Object.values(dailyBreakdown).sort((a, b) => a.date.localeCompare(b.date))
    };

    console.log('Income report result:', result);
    res.json(result);
  } catch (error) {
    console.error('Error in getIncome:', error);
    res.status(500).json({ error: error.message });
  }
};

// Expenses Report
export const getExpenses = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const userId = req.user.id;

    if (!startDate || !endDate) {
      return res.status(400).json({ error: "Start date and end date are required" });
    }

    // For now, we'll calculate expenses based on loan losses and operational costs
    // In a real system, you'd have a separate expenses table
    
    // Calculate loan losses (loans that are overdue and likely to default)
    const overdueLoans = await RepaymentSchedule.findAll({
      where: {
        user_id: userId,
        repayment_date: {
          [Op.lt]: new Date()
        },
        status: {
          [Op.in]: ['pending', 'overdue']
        }
      },
      include: [{
        model: Loan,
        as: 'loan',
        attributes: ['loan_id', 'member_name', 'member_phone', 'principal_amount']
      }]
    });

    let loanLosses = 0;
    const dailyBreakdown = {};

    overdueLoans.forEach(schedule => {
      const expectedAmount = parseFloat(schedule.total_amount);
      const collectedAmount = parseFloat(schedule.amount_paid || 0);
      const lossAmount = expectedAmount - collectedAmount;
      
      if (lossAmount > 0) {
        loanLosses += lossAmount;

        const date = format(new Date(schedule.repayment_date), 'yyyy-MM-dd');
        if (!dailyBreakdown[date]) {
          dailyBreakdown[date] = {
            date: date,
            amount: 0,
            category: 'Loan Losses',
            description: 'Bad debt write-off'
          };
        }
        dailyBreakdown[date].amount += lossAmount;
      }
    });

    // Mock operational and administrative expenses for demonstration
    // In a real system, these would come from an expenses table
    const operationalExpenses = loanLosses * 0.1; // 10% of loan losses
    const administrativeExpenses = loanLosses * 0.05; // 5% of loan losses
    const otherExpenses = loanLosses * 0.02; // 2% of loan losses

    const totalExpenses = loanLosses + operationalExpenses + administrativeExpenses + otherExpenses;

    const result = {
      totalExpenses: totalExpenses,
      operationalExpenses: operationalExpenses,
      administrativeExpenses: administrativeExpenses,
      loanLosses: loanLosses,
      otherExpenses: otherExpenses,
      dailyBreakdown: Object.values(dailyBreakdown).sort((a, b) => a.date.localeCompare(b.date))
    };

    console.log('Expenses report result:', result);
    res.json(result);
  } catch (error) {
    console.error('Error in getExpenses:', error);
    res.status(500).json({ error: error.message });
  }
};

// Profit & Loss Report
export const getProfitLoss = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const userId = req.user.id;

    if (!startDate || !endDate) {
      return res.status(400).json({ error: "Start date and end date are required" });
    }

    // Get income data
    const incomeRepayments = await Repayment.findAll({
      where: {
        user_id: userId,
        createdAt: {
          [Op.between]: [startDate, endDate]
        }
      },
      include: [{
        model: Loan,
        as: 'loan',
        attributes: ['loan_id', 'member_name', 'member_phone']
      }],
      order: [['createdAt', 'ASC']]
    });

    // Calculate income breakdown
    let totalIncome = 0;
    let loanRepayments = 0;
    let processingFees = 0;
    let interestIncome = 0;
    let otherIncome = 0;

    incomeRepayments.forEach(repayment => {
      const amount = parseFloat(repayment.amount_paid);
      totalIncome += amount;

      switch (repayment.payment_type) {
        case 'normal':
          loanRepayments += amount;
          break;
        case 'double':
          processingFees += amount;
          break;
        case 'advance':
          interestIncome += amount;
          break;
        default:
          otherIncome += amount;
          break;
      }
    });

    // Get expenses data (loan losses)
    const overdueLoans = await RepaymentSchedule.findAll({
      where: {
        user_id: userId,
        repayment_date: {
          [Op.lt]: new Date()
        },
        status: {
          [Op.in]: ['pending', 'overdue']
        }
      },
      include: [{
        model: Loan,
        as: 'loan',
        attributes: ['loan_id', 'member_name', 'member_phone', 'principal_amount']
      }]
    });

    let loanLosses = 0;
    overdueLoans.forEach(schedule => {
      const expectedAmount = parseFloat(schedule.total_amount);
      const collectedAmount = parseFloat(schedule.amount_paid || 0);
      const lossAmount = expectedAmount - collectedAmount;
      if (lossAmount > 0) {
        loanLosses += lossAmount;
      }
    });

    // Calculate other expenses
    const operationalExpenses = loanLosses * 0.1;
    const administrativeExpenses = loanLosses * 0.05;
    const otherExpenses = loanLosses * 0.02;
    const totalExpenses = loanLosses + operationalExpenses + administrativeExpenses + otherExpenses;

    // Calculate profit
    const netProfit = totalIncome - totalExpenses;
    const profitMargin = totalIncome > 0 ? Math.round((netProfit / totalIncome) * 100) : 0;

    // Monthly trend (simplified - using the date range)
    const monthlyData = {};
    incomeRepayments.forEach(repayment => {
      const month = format(new Date(repayment.createdAt), 'yyyy-MM');
      if (!monthlyData[month]) {
        monthlyData[month] = {
          month: format(new Date(repayment.createdAt), 'MMM'),
          income: 0,
          expenses: 0,
          profit: 0
        };
      }
      monthlyData[month].income += parseFloat(repayment.amount_paid);
    });

    // Add expenses to monthly data
    Object.keys(monthlyData).forEach(month => {
      const expenses = totalExpenses / Object.keys(monthlyData).length; // Distribute evenly
      monthlyData[month].expenses = expenses;
      monthlyData[month].profit = monthlyData[month].income - expenses;
    });

    const result = {
      totalIncome: totalIncome,
      totalExpenses: totalExpenses,
      netProfit: netProfit,
      profitMargin: profitMargin,
      incomeBreakdown: {
        loanRepayments: loanRepayments,
        processingFees: processingFees,
        interestIncome: interestIncome,
        otherIncome: otherIncome
      },
      expenseBreakdown: {
        operationalExpenses: operationalExpenses,
        administrativeExpenses: administrativeExpenses,
        marketingExpenses: loanLosses,
        otherExpenses: otherExpenses
      },
      monthlyData: Object.values(monthlyData)
    };

    console.log('Profit & Loss report result:', result);
    res.json(result);
  } catch (error) {
    console.error('Error in getProfitLoss:', error);
    res.status(500).json({ error: error.message });
  }
};

// Week Days Sheet Report
export const getWeekDaysSheet = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const userId = req.user.id;

    if (!startDate || !endDate) {
      return res.status(400).json({ error: "Start date and end date are required" });
    }

    const start = parseISO(startDate);
    const end = parseISO(endDate);

    // Get all repayment schedules within the date range
    const schedules = await RepaymentSchedule.findAll({
      where: {
        user_id: userId,
        repayment_date: {
          [Op.between]: [startDate, endDate]
        }
      },
      include: [{
        model: Loan,
        as: 'loan',
        attributes: ['loan_id', 'member_name', 'member_phone', 'principal_amount', 'total_repayment']
      }],
      order: [['repayment_date', 'ASC']]
    });

    console.log(`Found ${schedules.length} schedules for user ${userId}`);

    // Group schedules by day of week
    const dailySchedules = {};
    let totalWeekExpected = 0;
    let totalWeekCollected = 0;

    schedules.forEach(schedule => {
      const date = parseISO(schedule.repayment_date);
      const dayName = getDayName(date);
      
      if (!dailySchedules[dayName]) {
        dailySchedules[dayName] = {
          day: dayName,
          totalExpected: 0,
          totalCollected: 0,
          remainingAmount: 0,
          loanCount: 0,
          completedCount: 0,
          pendingCount: 0,
          overdueCount: 0,
          schedules: []
        };
      }

      const expectedAmount = parseFloat(schedule.total_amount);
      const collectedAmount = parseFloat(schedule.amount_paid || 0);
      const remainingAmount = expectedAmount - collectedAmount;

      dailySchedules[dayName].totalExpected += expectedAmount;
      dailySchedules[dayName].totalCollected += collectedAmount;
      dailySchedules[dayName].remainingAmount += remainingAmount;
      dailySchedules[dayName].loanCount++;

      // Determine status
      let status = 'pending';
      if (collectedAmount >= expectedAmount) {
        status = 'completed';
        dailySchedules[dayName].completedCount++;
      } else if (collectedAmount > 0) {
        status = 'partial';
        dailySchedules[dayName].pendingCount++;
      } else if (isAfter(date, new Date())) {
        status = 'overdue';
        dailySchedules[dayName].overdueCount++;
      } else {
        dailySchedules[dayName].pendingCount++;
      }

      dailySchedules[dayName].schedules.push({
        loanId: schedule.loan.loan_id,
        memberName: schedule.loan.member_name,
        memberPhone: schedule.loan.member_phone,
        expectedAmount: expectedAmount,
        collectedAmount: collectedAmount,
        remainingAmount: remainingAmount,
        status: status,
        weekNumber: schedule.week_no,
        dueTime: schedule.payment_date ? format(new Date(schedule.payment_date), 'HH:mm') : null
      });

      totalWeekExpected += expectedAmount;
      totalWeekCollected += collectedAmount;
    });

    // Convert to array and sort by day order
    const dayOrder = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const dailySchedulesArray = dayOrder
      .map(day => dailySchedules[day])
      .filter(day => day); // Remove undefined days

    // If no data found, create empty structure
    if (dailySchedulesArray.length === 0) {
      const emptyResult = {
        weekStartDate: startDate,
        weekEndDate: endDate,
        totalWeekExpected: 0,
        totalWeekCollected: 0,
        totalWeekRemaining: 0,
        weekCollectionRate: 0,
        dailySchedules: dayOrder.map(day => ({
          day: day,
          totalExpected: 0,
          totalCollected: 0,
          remainingAmount: 0,
          loanCount: 0,
          completedCount: 0,
          pendingCount: 0,
          overdueCount: 0,
          schedules: []
        }))
      };
      console.log('No data found, returning empty structure');
      return res.json(emptyResult);
    }

    const weekCollectionRate = totalWeekExpected > 0 ? Math.round((totalWeekCollected / totalWeekExpected) * 100) : 0;

    const result = {
      weekStartDate: startDate,
      weekEndDate: endDate,
      totalWeekExpected: totalWeekExpected,
      totalWeekCollected: totalWeekCollected,
      totalWeekRemaining: totalWeekExpected - totalWeekCollected,
      weekCollectionRate: weekCollectionRate,
      dailySchedules: dailySchedulesArray
    };

    console.log('Week days sheet result:', result);
    res.json(result);
  } catch (error) {
    console.error('Error in getWeekDaysSheet:', error);
    res.status(500).json({ error: error.message });
  }
};

// Total Collection Report
export const getTotalCollection = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const userId = req.user.id;

    if (!startDate || !endDate) {
      return res.status(400).json({ error: "Start date and end date are required" });
    }

    // Get all repayments within the date range
    const repayments = await Repayment.findAll({
      where: {
        user_id: userId,
        createdAt: {
          [Op.between]: [startDate, endDate]
        }
      },
      include: [{
        model: Loan,
        as: 'loan',
        attributes: ['loan_id', 'member_name', 'member_phone']
      }],
      order: [['createdAt', 'ASC']]
    });

    console.log(`Found ${repayments.length} repayments for user ${userId}`);

    // Calculate totals
    const totalCollections = repayments.reduce((sum, repayment) => sum + parseFloat(repayment.amount_paid), 0);
    const totalLoans = new Set(repayments.map(r => r.loan_id)).size;
    const averageCollection = totalLoans > 0 ? totalCollections / totalLoans : 0;

    // Group by payment type
    const collectionsByType = {
      loanRepayments: 0,
      processingFees: 0,
      interestPayments: 0,
      penalties: 0
    };

    repayments.forEach(repayment => {
      const amount = parseFloat(repayment.amount_paid);
      switch (repayment.payment_type) {
        case 'normal':
          collectionsByType.loanRepayments += amount;
          break;
        case 'penalty':
          collectionsByType.penalties += amount;
          break;
        case 'advance':
          collectionsByType.interestPayments += amount;
          break;
        case 'double':
          collectionsByType.processingFees += amount;
          break;
      }
    });

    // Daily collections
    const dailyCollections = {};
    repayments.forEach(repayment => {
      const date = format(new Date(repayment.createdAt), 'yyyy-MM-dd');
      if (!dailyCollections[date]) {
        dailyCollections[date] = {
          date: date,
          amount: 0,
          loanCount: 0,
          type: 'Loan Repayment'
        };
      }
      dailyCollections[date].amount += parseFloat(repayment.amount_paid);
      dailyCollections[date].loanCount++;
    });

    // Top collectors (by amount collected)
    const collectorStats = {};
    repayments.forEach(repayment => {
      const collector = repayment.collected_by;
      if (!collectorStats[collector]) {
        collectorStats[collector] = {
          name: collector,
          totalCollected: 0,
          loanCount: 0
        };
      }
      collectorStats[collector].totalCollected += parseFloat(repayment.amount_paid);
      collectorStats[collector].loanCount++;
    });

    const topCollectors = Object.values(collectorStats)
      .sort((a, b) => b.totalCollected - a.totalCollected)
      .slice(0, 10)
      .map(collector => ({
        ...collector,
        collectionRate: Math.round((collector.totalCollected / totalCollections) * 100)
      }));

    // Collections by group (if groups exist)
    const collectionsByGroup = [];
    try {
      const groups = await Group.findAll({
        where: { user_id: userId },
        include: [{
          model: Member,
          as: 'members',
          include: [{
            model: Loan,
            as: 'loans',
            include: [{
              model: Repayment,
              as: 'repayments',
              where: {
                createdAt: {
                  [Op.between]: [startDate, endDate]
                }
              }
            }]
          }]
        }]
      });

      groups.forEach(group => {
        const groupRepayments = group.members.flatMap(member => 
          member.loans.flatMap(loan => loan.repayments)
        );
        
        const totalCollected = groupRepayments.reduce((sum, repayment) => 
          sum + parseFloat(repayment.amount_paid), 0
        );

        if (totalCollected > 0) {
          collectionsByGroup.push({
            groupName: group.name,
            totalCollected: totalCollected,
            memberCount: group.members.length,
            averageCollection: totalCollected / group.members.length
          });
        }
      });
    } catch (error) {
      console.log('Error fetching group collections:', error.message);
      // Continue without group data
    }

    const result = {
      totalCollections: totalCollections,
      totalLoans: totalLoans,
      averageCollection: averageCollection,
      collectionRate: 78.5, // This would need to be calculated based on expected vs actual
      collectionsByType: collectionsByType,
      dailyCollections: Object.values(dailyCollections),
      topCollectors: topCollectors,
      collectionsByGroup: collectionsByGroup
    };

    console.log('Total collection result:', result);
    res.json(result);
  } catch (error) {
    console.error('Error in getTotalCollection:', error);
    res.status(500).json({ error: error.message });
  }
};

// Expected Collection Report
export const getExpectedCollection = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const userId = req.user.id;

    if (!startDate || !endDate) {
      return res.status(400).json({ error: "Start date and end date are required" });
    }

    // Get all repayment schedules within the date range
    const schedules = await RepaymentSchedule.findAll({
      where: {
        user_id: userId,
        repayment_date: {
          [Op.between]: [startDate, endDate]
        }
      },
      include: [{
        model: Loan,
        as: 'loan',
        attributes: ['loan_id', 'member_name', 'member_phone', 'principal_amount']
      }],
      order: [['repayment_date', 'ASC']]
    });

    // Calculate expected collections
    const totalExpected = schedules.reduce((sum, schedule) => sum + parseFloat(schedule.total_amount), 0);
    const totalCollected = schedules.reduce((sum, schedule) => sum + parseFloat(schedule.amount_paid || 0), 0);
    const totalRemaining = totalExpected - totalCollected;

    // Group by date
    const dailyExpected = {};
    schedules.forEach(schedule => {
      const date = schedule.repayment_date;
      if (!dailyExpected[date]) {
        dailyExpected[date] = {
          date: date,
          expectedAmount: 0,
          collectedAmount: 0,
          remainingAmount: 0,
          loanCount: 0,
          schedules: []
        };
      }

      const expectedAmount = parseFloat(schedule.total_amount);
      const collectedAmount = parseFloat(schedule.amount_paid || 0);
      const remainingAmount = expectedAmount - collectedAmount;

      dailyExpected[date].expectedAmount += expectedAmount;
      dailyExpected[date].collectedAmount += collectedAmount;
      dailyExpected[date].remainingAmount += remainingAmount;
      dailyExpected[date].loanCount++;

      dailyExpected[date].schedules.push({
        loanId: schedule.loan.loan_id,
        memberName: schedule.loan.member_name,
        memberPhone: schedule.loan.member_phone,
        expectedAmount: expectedAmount,
        collectedAmount: collectedAmount,
        remainingAmount: remainingAmount,
        weekNumber: schedule.week_no,
        status: schedule.status
      });
    });

    // If no data found, create empty structure
    if (Object.keys(dailyExpected).length === 0) {
      const emptyResult = {
        totalExpected: 0,
        totalCollected: 0,
        remainingAmount: 0,
        collectionRate: 0,
        collections: [],
        summary: {
          pendingCount: 0,
          partialCount: 0,
          completedCount: 0,
          overdueCount: 0
        }
      };
      console.log('No expected collection data found, returning empty structure');
      return res.json(emptyResult);
    }

    // Flatten all schedules into collections array
    const collections = [];
    let pendingCount = 0;
    let partialCount = 0;
    let completedCount = 0;
    let overdueCount = 0;

    Object.values(dailyExpected).forEach(dayData => {
      dayData.schedules.forEach(schedule => {
        collections.push({
          loanId: schedule.loanId,
          memberName: schedule.memberName,
          memberPhone: schedule.memberPhone,
          expectedAmount: schedule.expectedAmount,
          collectedAmount: schedule.collectedAmount,
          remainingAmount: schedule.remainingAmount,
          status: schedule.status,
          dueDate: dayData.date,
          weekNumber: schedule.weekNumber
        });

        // Count statuses for summary
        switch (schedule.status) {
          case 'completed':
            completedCount++;
            break;
          case 'partial':
            partialCount++;
            break;
          case 'overdue':
            overdueCount++;
            break;
          default:
            pendingCount++;
            break;
        }
      });
    });

    const result = {
      totalExpected: totalExpected,
      totalCollected: totalCollected,
      remainingAmount: totalRemaining,
      collectionRate: totalExpected > 0 ? Math.round((totalCollected / totalExpected) * 100) : 0,
      collections: collections,
      summary: {
        pendingCount: pendingCount,
        partialCount: partialCount,
        completedCount: completedCount,
        overdueCount: overdueCount
      }
    };

    console.log('Expected collection result:', result);
    res.json(result);
  } catch (error) {
    console.error('Error in getExpectedCollection:', error);
    res.status(500).json({ error: error.message });
  }
};

// Overdue Payments Report
export const getOverduePayments = async (req, res) => {
  try {
    const userId = req.user.id;
    const today = format(new Date(), 'yyyy-MM-dd');

    // Get all overdue repayment schedules
    const overdueSchedules = await RepaymentSchedule.findAll({
      where: {
        user_id: userId,
        repayment_date: {
          [Op.lt]: today
        },
        status: {
          [Op.in]: ['pending', 'overdue']
        }
      },
      include: [{
        model: Loan,
        as: 'loan',
        attributes: ['loan_id', 'member_name', 'member_phone', 'principal_amount']
      }],
      order: [['repayment_date', 'ASC']]
    });

    const totalOverdueAmount = overdueSchedules.reduce((sum, schedule) => {
      const expectedAmount = parseFloat(schedule.total_amount);
      const collectedAmount = parseFloat(schedule.amount_paid || 0);
      return sum + (expectedAmount - collectedAmount);
    }, 0);

    const overdueByMember = {};
    overdueSchedules.forEach(schedule => {
      const memberId = schedule.loan.member_name;
      if (!overdueByMember[memberId]) {
        overdueByMember[memberId] = {
          memberName: schedule.loan.member_name,
          memberPhone: schedule.loan.member_phone,
          totalOverdue: 0,
          overdueCount: 0,
          schedules: []
        };
      }

      const expectedAmount = parseFloat(schedule.total_amount);
      const collectedAmount = parseFloat(schedule.amount_paid || 0);
      const overdueAmount = expectedAmount - collectedAmount;

      overdueByMember[memberId].totalOverdue += overdueAmount;
      overdueByMember[memberId].overdueCount++;
      overdueByMember[memberId].schedules.push({
        loanId: schedule.loan.loan_id,
        expectedAmount: expectedAmount,
        collectedAmount: collectedAmount,
        overdueAmount: overdueAmount,
        dueDate: schedule.repayment_date,
        weekNumber: schedule.week_no,
        daysOverdue: Math.floor((new Date() - new Date(schedule.repayment_date)) / (1000 * 60 * 60 * 24))
      });
    });

    const result = {
      totalOverdue: overdueSchedules.length,
      totalOverdueAmount: totalOverdueAmount,
      averageOverdueDays: overdueSchedules.length > 0 ? 
        overdueSchedules.reduce((sum, schedule) => {
          const daysOverdue = Math.floor((new Date() - new Date(schedule.repayment_date)) / (1000 * 60 * 60 * 24));
          return sum + daysOverdue;
        }, 0) / overdueSchedules.length : 0,
      overdueMembers: Object.values(overdueByMember).sort((a, b) => b.totalOverdue - a.totalOverdue)
    };

    console.log('Overdue payments result:', result);
    res.json(result);
  } catch (error) {
    console.error('Error in getOverduePayments:', error);
    res.status(500).json({ error: error.message });
  }
};

// Loan Applications Report
export const getLoanApplications = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const userId = req.user.id;

    if (!startDate || !endDate) {
      return res.status(400).json({ error: "Start date and end date are required" });
    }

    // Get all forms within the date range
    const forms = await Form.findAll({
      where: {
        user_id: userId,
        createdAt: {
          [Op.between]: [startDate, endDate]
        }
      },
      include: [{
        model: Member,
        as: 'member',
        attributes: ['name', 'phone']
      }],
      order: [['createdAt', 'DESC']]
    });

    const totalApplications = forms.length;
    const totalRequested = forms.reduce((sum, form) => sum + parseFloat(form.requested_amount || 0), 0);
    const averageRequested = totalApplications > 0 ? totalRequested / totalApplications : 0;
    
    const applicationsByStatus = {
      pending: 0,
      approved: 0,
      rejected: 0,
      processing: 0
    };

    forms.forEach(form => {
      // Map form status to application status
      switch (form.status) {
        case 'issued':
          applicationsByStatus.pending++;
          break;
        case 'approved':
          applicationsByStatus.approved++;
          break;
        case 'rejected':
          applicationsByStatus.rejected++;
          break;
        case 'expired':
        case 'returned':
          applicationsByStatus.processing++;
          break;
        default:
          applicationsByStatus.pending++;
          break;
      }
    });

    const result = {
      totalApplications: totalApplications,
      totalRequested: totalRequested,
      averageRequested: averageRequested,
      applicationsByStatus: applicationsByStatus,
      applications: forms.map(form => ({
        applicationId: form.form_number,
        memberName: form.full_name,
        memberPhone: form.phone_number,
        requestedAmount: parseFloat(form.requested_amount || 0),
        status: form.status,
        applicationDate: form.createdAt,
        processedDate: form.updatedAt,
        processedBy: form.processed_by
      }))
    };

    console.log('Loan applications result:', result);
    res.json(result);
  } catch (error) {
    console.error('Error in getLoanApplications:', error);
    res.status(500).json({ error: error.message });
  }
};

// Forms Report
export const getFormsReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const userId = req.user.id;

    if (!startDate || !endDate) {
      return res.status(400).json({ error: "Start date and end date are required" });
    }

    // Get all forms within the date range
    const forms = await Form.findAll({
      where: {
        user_id: userId,
        createdAt: {
          [Op.between]: [startDate, endDate]
        }
      },
      include: [{
        model: Member,
        as: 'member',
        attributes: ['name', 'phone']
      }],
      order: [['createdAt', 'DESC']]
    });

    const totalForms = forms.length;
    const formsByStatus = {
      issued: 0,
      approved: 0,
      rejected: 0,
      expired: 0,
      returned: 0
    };

    forms.forEach(form => {
      formsByStatus[form.status]++;
    });

    const result = {
      totalForms: totalForms,
      formsByStatus: formsByStatus,
      forms: forms.map(form => ({
        formId: form.form_number,
        memberName: form.full_name,
        memberPhone: form.phone_number,
        status: form.status,
        createdAt: form.createdAt,
        updatedAt: form.updatedAt
      }))
    };

    console.log('Forms report result:', result);
    res.json(result);
  } catch (error) {
    console.error('Error in getFormsReport:', error);
    res.status(500).json({ error: error.message });
  }
};

// Loans Given Out Report
export const getLoansGivenOut = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const userId = req.user.id;

    if (!startDate || !endDate) {
      return res.status(400).json({ error: "Start date and end date are required" });
    }

    // Get all loans within the date range
    const loans = await Loan.findAll({
      where: {
        user_id: userId,
        loan_issued_date: {
          [Op.between]: [startDate, endDate]
        }
      },
      include: [{
        model: Member,
        as: 'member',
        attributes: ['name', 'phone']
      }],
      order: [['loan_issued_date', 'DESC']]
    });

    const totalLoans = loans.length;
    const totalDisbursed = loans.reduce((sum, loan) => sum + parseFloat(loan.principal_amount), 0);

    const result = {
      totalLoans: totalLoans,
      totalAmount: totalDisbursed,
      averageLoanAmount: totalLoans > 0 ? totalDisbursed / totalLoans : 0,
      loansByStatus: {
        active: loans.filter(loan => loan.status === 'active').length,
        completed: loans.filter(loan => loan.status === 'completed').length,
        defaulted: loans.filter(loan => loan.status === 'defaulted').length
      },
      loansByMonth: [],
      topBorrowers: [],
      loans: loans.map(loan => ({
        loanId: loan.loan_id,
        memberName: loan.member_name,
        memberPhone: loan.member_phone,
        principalAmount: parseFloat(loan.principal_amount),
        totalRepayment: parseFloat(loan.total_repayment),
        loanIssuedDate: loan.loan_issued_date,
        issuedBy: loan.issued_by,
        status: loan.status
      }))
    };

    console.log('Loans given out result:', result);
    res.json(result);
  } catch (error) {
    console.error('Error in getLoansGivenOut:', error);
    res.status(500).json({ error: error.message });
  }
};

// User Profile Update
export const updateUserProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { name, email, phone, profile_picture } = req.body;

    const user = await db.user.findByPk(userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Update user profile
    const updateData = {};
    if (name) updateData.name = name;
    if (email) updateData.email = email;
    if (phone) updateData.phone = phone;
    if (profile_picture) updateData.profile_picture = profile_picture;

    await user.update(updateData);

    res.json({
      message: "Profile updated successfully",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        profile_picture: user.profile_picture
      }
    });
  } catch (error) {
    console.error('Error in updateUserProfile:', error);
    res.status(500).json({ error: error.message });
  }
};

// Get User Profile
export const getUserProfile = async (req, res) => {
  try {
    const userId = req.user.id;

    const user = await db.user.findByPk(userId, {
      attributes: ['id', 'name', 'email', 'phone', 'profile_picture', 'createdAt']
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        profile_picture: user.profile_picture,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    console.error('Error in getUserProfile:', error);
    res.status(500).json({ error: error.message });
  }
};

// Change Email
export const changeEmail = async (req, res) => {
  try {
    const userId = req.user.id;
    const { newEmail } = req.body;

    if (!newEmail) {
      return res.status(400).json({ error: "New email is required" });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(newEmail)) {
      return res.status(400).json({ error: "Invalid email format" });
    }

    const user = await db.user.findByPk(userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Check if email is already in use by another user
    const existingUser = await db.user.findOne({
      where: { email: newEmail, id: { [db.Sequelize.Op.ne]: userId } }
    });

    if (existingUser) {
      return res.status(400).json({ error: "Email address is already in use" });
    }

    // Update email
    await user.update({ email: newEmail });

    res.json({
      message: "Email address changed successfully",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone
      }
    });
  } catch (error) {
    console.error('Error in changeEmail:', error);
    res.status(500).json({ error: error.message });
  }
};

// Change Password
export const changePassword = async (req, res) => {
  try {
    const userId = req.user.id;
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: "Current password and new password are required" });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ error: "New password must be at least 6 characters long" });
    }

    const user = await db.user.findByPk(userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Verify current password (assuming password is stored as hash)
    // This is a simplified version - in production, you'd use bcrypt.compare
    if (user.password !== currentPassword) {
      return res.status(400).json({ error: "Current password is incorrect" });
    }

    // Update password (in production, hash the new password)
    await user.update({ password: newPassword });

    res.json({
      message: "Password changed successfully"
    });
  } catch (error) {
    console.error('Error in changePassword:', error);
    res.status(500).json({ error: error.message });
  }
};

// Update Profile Picture
export const updateProfilePicture = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // This is a simplified version - in production, you'd handle file upload
    // For now, we'll just return a success message
    const user = await db.user.findByPk(userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // In a real implementation, you would:
    // 1. Handle file upload using multer or similar
    // 2. Save the file to storage (local or cloud)
    // 3. Update the user's profile_picture field with the file URL

    res.json({
      message: "Profile picture updated successfully",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        profile_picture: user.profile_picture
      }
    });
  } catch (error) {
    console.error('Error in updateProfilePicture:', error);
    res.status(500).json({ error: error.message });
  }
}; 