import { ValidatedTransaction } from "./schema";

export function calculateHighestSpendingCategory(transactions: ValidatedTransaction[]) {
  if (!transactions || transactions.length === 0) {
    return { category: null, amount: 0 };
  }

  const categoryTotals = transactions.reduce((acc, tx) => {
    // Exclude 'ghost' simulations to prevent skewing pure analytical historicals
    if (tx.isGhost || tx.status !== "completed") return acc;
    
    // Ensure amount is handled correctly
    const val = typeof tx.amount === 'number' ? tx.amount : 0;
    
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
    amount: categoryTotals[highestCategory] || 0
  };
}
