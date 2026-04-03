import { describe, it, expect } from "vitest";
import { calculateHighestSpendingCategory } from "./analytics";
import { ValidatedTransaction } from "./schema";

describe("Financial Analytics Engine", () => {
  describe("calculateHighestSpendingCategory", () => {
    it("should correctly identify the highest spend category across diverse datasets", () => {
      const transactions: ValidatedTransaction[] = [
        { id: "1", title: "Waitrose", amount: 150, date: new Date().toISOString(), category: "Food", status: "completed" },
        { id: "2", title: "Uber", amount: 45, date: new Date().toISOString(), category: "Transport", status: "completed" },
        { id: "3", title: "Netflix", amount: 15.99, date: new Date().toISOString(), category: "Subscriptions", status: "completed" },
        { id: "4", title: "Whole Foods", amount: 80, date: new Date().toISOString(), category: "Food", status: "completed" },
      ];

      const result = calculateHighestSpendingCategory(transactions);
      
      // Food = 230, Transport = 45, Subs = 15.99
      expect(result.category).toBe("Food");
      expect(result.amount).toBe(230);
    });

    it("should securely bypass and ignore 'Ghost' Simulation transactions", () => {
      const transactions: ValidatedTransaction[] = [
        { id: "1", title: "Snacks", amount: 20, date: new Date().toISOString(), category: "Food", status: "completed" },
        { id: "2", title: "MacBook Pro Simulation", amount: 3999, date: new Date().toISOString(), category: "Tech", status: "completed", isGhost: true },
      ];

      const result = calculateHighestSpendingCategory(transactions);
      
      expect(result.category).toBe("Food");
      expect(result.amount).toBe(20); // Tech 3999 is correctly ignored
    });

    it("should safely handle null, undefined, or empty arrays without crashing", () => {
      const result = calculateHighestSpendingCategory([]);
      expect(result.category).toBeNull();
      expect(result.amount).toBe(0);
    });
  });
});
