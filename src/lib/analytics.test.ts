import { describe, it, expect } from "vitest";
import {
  calculateHighestSpendingCategory,
  calculateNetFlow,
  calculateSavingsRate,
  calculateMonthlyComparison,
  calculateMonthlyFlow,
  calculateCategoryBreakdown,
} from "./analytics";
import { ValidatedTransaction } from "./schema";

const base = (overrides: Partial<ValidatedTransaction>): ValidatedTransaction => ({
  id: "test-1",
  title: "Test Transaction",
  amount: 100,
  date: new Date().toISOString(),
  category: "Food",
  type: "expense",
  status: "completed",
  ...overrides,
});

const MOCK_TXS: ValidatedTransaction[] = [
  base({ id: "1", title: "Salary",     amount: 5000, type: "income",  category: "Other" }),
  base({ id: "2", title: "Freelance",  amount: 1000, type: "income",  category: "Other" }),
  base({ id: "3", title: "Groceries",  amount: 300,  type: "expense", category: "Food" }),
  base({ id: "4", title: "Uber",       amount: 80,   type: "expense", category: "Transport" }),
  base({ id: "5", title: "Netflix",    amount: 15,   type: "expense", category: "Subscriptions" }),
  base({ id: "6", title: "MacBook",    amount: 2000, type: "expense", category: "Tech" }),
];

describe("calculateHighestSpendingCategory", () => {
  it("returns the category with the highest spend", () => {
    const result = calculateHighestSpendingCategory(MOCK_TXS);
    expect(result.category).toBe("Tech");
    expect(result.amount).toBe(2000);
  });

  it("ignores income transactions", () => {
    const incomeOnly = [base({ id: "i1", type: "income", category: "Other" })];
    const result = calculateHighestSpendingCategory(incomeOnly);
    expect(result.category).toBeNull();
  });

  it("handles empty input", () => {
    const result = calculateHighestSpendingCategory([]);
    expect(result.category).toBeNull();
    expect(result.amount).toBe(0);
  });
});

describe("calculateNetFlow", () => {
  it("correctly computes income, expenses, and net", () => {
    const { income, expenses, net } = calculateNetFlow(MOCK_TXS);
    expect(income).toBe(6000);
    expect(expenses).toBe(2395);
    expect(net).toBe(3605);
  });

  it("handles all-expense transactions", () => {
    const expOnly = MOCK_TXS.filter(t => t.type === "expense");
    const { income, net } = calculateNetFlow(expOnly);
    expect(income).toBe(0);
    expect(net).toBeLessThan(0);
  });
});

describe("calculateSavingsRate", () => {
  it("returns a rate between 0 and 100", () => {
    const rate = calculateSavingsRate(MOCK_TXS);
    expect(rate).toBeGreaterThanOrEqual(0);
    expect(rate).toBeLessThanOrEqual(100);
  });

  it("returns 0 when no income", () => {
    const expOnly = MOCK_TXS.filter(t => t.type === "expense");
    expect(calculateSavingsRate(expOnly)).toBe(0);
  });
});

describe("calculateMonthlyFlow", () => {
  it("returns exactly 6 months of data", () => {
    const result = calculateMonthlyFlow(MOCK_TXS);
    expect(result).toHaveLength(6);
    result.forEach(m => {
      expect(m).toHaveProperty("label");
      expect(m).toHaveProperty("income");
      expect(m).toHaveProperty("expense");
    });
  });
});

describe("calculateCategoryBreakdown", () => {
  it("only includes expenses", () => {
    const result = calculateCategoryBreakdown(MOCK_TXS);
    result.forEach(item => {
      expect(["Food", "Transport", "Subscriptions", "Tech"]).toContain(item.name);
    });
  });

  it("sorts descending by value", () => {
    const result = calculateCategoryBreakdown(MOCK_TXS);
    for (let i = 1; i < result.length; i++) {
      expect(result[i - 1].value).toBeGreaterThanOrEqual(result[i].value);
    }
  });
});

describe("calculateMonthlyComparison", () => {
  it("returns numeric deltas", () => {
    const result = calculateMonthlyComparison(MOCK_TXS);
    expect(typeof result.delta).toBe("number");
    expect(typeof result.curExpenses).toBe("number");
  });
});
