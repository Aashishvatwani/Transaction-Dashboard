import { ValidatedTransaction } from "./schema";

export function calculateHighestSpendingCategory(transactions: ValidatedTransaction[]) {
  if (!transactions || transactions.length === 0) {
    return { category: null, amount: 0 };
  }

  const categoryTotals = transactions.reduce((acc, tx) => {
    if (tx.isGhost || tx.status !== "completed" || tx.type !== "expense") return acc;
    const val = typeof tx.amount === "number" ? tx.amount : 0;
    acc[tx.category] = (acc[tx.category] || 0) + val;
    return acc;
  }, {} as Record<string, number>);

  const categories = Object.keys(categoryTotals);
  if (categories.length === 0) return { category: null, amount: 0 };

  const highestCategory = categories.reduce((a, b) =>
    categoryTotals[a] > categoryTotals[b] ? a : b
  );

  return {
    category: highestCategory,
    amount: categoryTotals[highestCategory] || 0,
  };
}

export function calculateNetFlow(transactions: ValidatedTransaction[]) {
  const real = transactions.filter(tx => !tx.isGhost && tx.status === "completed");
  const income = real.reduce((s, tx) => tx.type === "income" ? s + tx.amount : s, 0);
  const expenses = real.reduce((s, tx) => tx.type === "expense" ? s + tx.amount : s, 0);
  return { income, expenses, net: income - expenses };
}

export function calculateSavingsRate(transactions: ValidatedTransaction[]) {
  const { income, expenses } = calculateNetFlow(transactions);
  if (!income) return 0;
  return Math.max(0, Math.round(((income - expenses) / income) * 100));
}

export function calculateMonthlyComparison(transactions: ValidatedTransaction[]) {
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  const prevMonth = currentMonth === 0 ? 11 : currentMonth - 1;
  const prevYear = currentMonth === 0 ? currentYear - 1 : currentYear;

  const real = transactions.filter(tx => !tx.isGhost && tx.status === "completed");

  const inMonth = (tx: ValidatedTransaction, m: number, y: number) => {
    const d = new Date(tx.date);
    return d.getMonth() === m && d.getFullYear() === y;
  };

  const curExpenses = real.filter(tx => tx.type === "expense" && inMonth(tx, currentMonth, currentYear))
    .reduce((s, tx) => s + tx.amount, 0);
  const prevExpenses = real.filter(tx => tx.type === "expense" && inMonth(tx, prevMonth, prevYear))
    .reduce((s, tx) => s + tx.amount, 0);
  const curIncome = real.filter(tx => tx.type === "income" && inMonth(tx, currentMonth, currentYear))
    .reduce((s, tx) => s + tx.amount, 0);
  const prevIncome = real.filter(tx => tx.type === "income" && inMonth(tx, prevMonth, prevYear))
    .reduce((s, tx) => s + tx.amount, 0);

  const delta = prevExpenses > 0 ? ((curExpenses - prevExpenses) / prevExpenses) * 100 : 0;

  return { curExpenses, prevExpenses, curIncome, prevIncome, delta: Math.round(delta * 10) / 10 };
}

/** Returns last 6 months of income vs expense for flow chart */
export function calculateMonthlyFlow(transactions: ValidatedTransaction[]) {
  const now = new Date();
  const months: { label: string; income: number; expense: number }[] = [];

  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const m = d.getMonth();
    const y = d.getFullYear();
    const label = d.toLocaleString("default", { month: "short" });

    const real = transactions.filter(tx => !tx.isGhost && tx.status === "completed");
    const inMonth = (tx: ValidatedTransaction) => {
      const td = new Date(tx.date);
      return td.getMonth() === m && td.getFullYear() === y;
    };

    const income = real.filter(tx => tx.type === "income" && inMonth(tx)).reduce((s, tx) => s + tx.amount, 0);
    const expense = real.filter(tx => tx.type === "expense" && inMonth(tx)).reduce((s, tx) => s + tx.amount, 0);
    months.push({ label, income: Math.round(income), expense: Math.round(expense) });
  }
  return months;
}

/** Category spend breakdown for donut chart */
export function calculateCategoryBreakdown(transactions: ValidatedTransaction[]) {
  const real = transactions.filter(tx => !tx.isGhost && tx.status === "completed" && tx.type === "expense");
  const totals = real.reduce((acc, tx) => {
    acc[tx.category] = (acc[tx.category] || 0) + tx.amount;
    return acc;
  }, {} as Record<string, number>);

  return Object.entries(totals)
    .sort((a, b) => b[1] - a[1])
    .map(([name, value]) => ({ name, value: Math.round(value) }));
}
