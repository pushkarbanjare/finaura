import { connectDB } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { Expense } from "@/models/Expense";
import { User } from "@/models/User";

function sumAmount(expenses: any[]) {
  return expenses.reduce((sum, exp) => sum + exp.amount, 0);
}

function groupByCategory(expenses: any[]) {
  const totals: Record<string, number> = {};
  expenses.forEach((exp) => {
    totals[exp.category] = (totals[exp.category] || 0) + exp.amount;
  });
  return totals;
}

// monthly summary data
export async function getSummaryData(
  userId: string,
  month: number,
  year: number,
) {
  await connectDB();

  const user = await User.findById(userId);
  if (!user) throw new AppError("User not found", 404);

  // data boundaries
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const salary = user.salary ?? 0;

  // expense within date range
  const expenses = await Expense.find({
    userId,
    date: { $gte: firstDay, $lte: lastDay },
  });

  // data transformation
  const totalSpend = sumAmount(expenses);
  const categoryTotals = groupByCategory(expenses);

  const dailySpend: Record<string, number> = {};
  expenses.forEach((exp) => {
    const day = new Date(exp.date).getDate();
    dailySpend[day] = (dailySpend[day] || 0) + exp.amount;
  });

  const savings = salary - totalSpend;

  return {
    month: firstDay.toLocaleString("default", { month: "long" }),
    monthNumber: month,
    year,
    salary,
    totalSpend,
    savings,
    categoryTotals,
    dailySpend,
  };
}

// cumulative savings toward the goal, since the user's first tracked expense
export async function getGoalProgress(userId: string, month: number, year: number) {
  await connectDB();

  const user = await User.findById(userId);
  if (!user) throw new AppError("User not found", 404);

  const salary = user.salary ?? 0;
  const selectedMonthEnd = new Date(year, month + 1, 0);

  const firstExpense = await Expense.findOne({ userId }).sort({ date: 1 });
  if (!firstExpense) {
    return { cumulativeSavings: 0 };
  }

  const startDate = new Date(firstExpense.date);
  const startMonthStart = new Date(startDate.getFullYear(), startDate.getMonth(), 1);

  const expensesTillSelectedMonth = await Expense.find({
    userId,
    date: { $gte: startMonthStart, $lte: selectedMonthEnd },
  });

  const totalSpendTillNow = sumAmount(expensesTillSelectedMonth);

  const monthsElapsed = Math.max(
    1,
    (year - startDate.getFullYear()) * 12 + (month - startDate.getMonth()) + 1,
  );

  const cumulativeSavings = salary * monthsElapsed - totalSpendTillNow;

  return { cumulativeSavings };
}

// insight engine
export async function getInsightsData(userId: string, month: number, year: number) {
  await connectDB();

  const user = await User.findById(userId);
  if (!user) throw new AppError("User not found", 404);

  const { salary = 0, goalAmount = 0, goalYear = 0 } = user;

  // timeframe
  const thisMonthStart = new Date(year, month, 1);
  const thisMonthEnd = new Date(year, month + 1, 0);
  const lastMonthStart = new Date(year, month - 1, 1);
  const lastMonthEnd = new Date(year, month, 0);

  const thisMonthExpenses = await Expense.find({
    userId,
    date: { $gte: thisMonthStart, $lte: thisMonthEnd },
  });
  const lastMonthExpenses = await Expense.find({
    userId,
    date: { $gte: lastMonthStart, $lte: lastMonthEnd },
  });

  const thisMonthSpend = sumAmount(thisMonthExpenses);
  const lastMonthSpend = sumAmount(lastMonthExpenses);
  const categoryTotals = groupByCategory(thisMonthExpenses);

  const insights: string[] = [];

  // comparision
  if (lastMonthSpend > 0) {
    const change = ((thisMonthSpend - lastMonthSpend) / lastMonthSpend) * 100;

    if (change > 20) {
      insights.push(
        `Your spending increased by ${change.toFixed(1)}% compared to last month.`,
      );
    } else if (change < -20) {
      insights.push(
        `Nice! You reduced spending by ${Math.abs(change).toFixed(1)}% compared to last month.`,
      );
    }
  }

  // threshold alert
  for (const category in categoryTotals) {
    if (salary > 0 && categoryTotals[category] > salary * 0.3) {
      insights.push(
        `You spent ${((categoryTotals[category] / salary) * 100).toFixed(
          1,
        )}% of your salary on ${category}.`,
      );
    }
  }

  // savings feedback
  const savings = salary - thisMonthSpend;
  if (savings >= 0) {
    insights.push(`You saved ₹${savings} this month. Good job!`);
  } else {
    insights.push(`You overspent this month by ₹${Math.abs(savings)}.`);
  }

  // goal forecasting
  const realNow = new Date();
  if (goalAmount > 0 && goalYear > realNow.getFullYear()) {
    const yearsLeft = goalYear - realNow.getFullYear();
    const requiredMonthly = Math.round(goalAmount / (yearsLeft * 12));
    insights.push(
      `To achieve your goal of ₹${goalAmount} by ${goalYear}, you need to save approximately ₹${requiredMonthly} per month.`,
    );
  }

  return { insights };
}
