import { Category } from "@/lib/schema";

export type Transaction = {
  id: string;
  title: string;
  amount: number;
  date: string;
  category: Category;
  type: "income" | "expense";
  status: "completed" | "pending";
  isGhost?: boolean;
};

const INCOME_ENTRIES: { title: string; category: Category; amount: number }[] = [
  { title: "Monthly Salary",          category: "Other",          amount: 6500 },
  { title: "Freelance Design Work",   category: "Other",          amount: 1200 },
  { title: "Dividend Payout",         category: "Other",          amount: 340  },
  { title: "Consulting Fee",          category: "Other",          amount: 850  },
  { title: "Rental Income",           category: "Other",          amount: 1400 },
  { title: "Stock Options Vested",    category: "Tech",           amount: 2100 },
  { title: "Bonus Payment",           category: "Other",          amount: 900  },
  { title: "Side Project Revenue",    category: "Tech",           amount: 475  },
];

const EXPENSE_ENTRIES: { title: string; category: Category }[] = [
  { title: "Uber Trip",              category: "Transport"      },
  { title: "Waitrose Stores",        category: "Food"           },
  { title: "Netflix Subscription",   category: "Subscriptions"  },
  { title: "Apple Store",            category: "Tech"           },
  { title: "Amazon Order",           category: "Tech"           },
  { title: "Spotify Premium",        category: "Subscriptions"  },
  { title: "Whole Foods Market",     category: "Food"           },
  { title: "Flight to Tokyo",        category: "Transport"      },
  { title: "Cinema Tickets",         category: "Entertainment"  },
  { title: "Gym Membership",         category: "Subscriptions"  },
  { title: "Electric Utility",       category: "Subscriptions"  },
  { title: "Water Supply",           category: "Subscriptions"  },
  { title: "Fiber Internet",         category: "Subscriptions"  },
  { title: "Steakhouse Dinner",      category: "Food"           },
  { title: "Shell Station Gas",      category: "Transport"      },
  { title: "Four Seasons Hotel",     category: "Entertainment"  },
  { title: "Museum Admission",       category: "Entertainment"  },
  { title: "Train to London",        category: "Transport"      },
  { title: "Phone Bill AT&T",        category: "Subscriptions"  },
  { title: "Haircut Salon",          category: "Other"          },
  { title: "Local Grocery",          category: "Food"           },
  { title: "GameStop Purchase",      category: "Entertainment"  },
  { title: "Book Store",             category: "Entertainment"  },
  { title: "Parking Garage",         category: "Transport"      },
  { title: "Adobe CC Subscription",  category: "Subscriptions"  },
  { title: "Coffee at Blue Bottle",  category: "Food"           },
  { title: "Airbnb Stay",            category: "Entertainment"  },
  { title: "Taxis & Rides",          category: "Transport"      },
  { title: "Smart Watch",            category: "Tech"           },
  { title: "Cloud Storage Plan",     category: "Subscriptions"  },
  { title: "Restaurant Dinner",      category: "Food"           },
  { title: "Concert Tickets",        category: "Entertainment"  },
];

export const generateMockTransactions = (): Transaction[] => {
  const txs: Transaction[] = [];
  const now = Date.now();
  const NINETY_DAYS = 1000 * 60 * 60 * 24 * 90;

  // Generate income transactions spread over last 90 days
  INCOME_ENTRIES.forEach((e, i) => {
    txs.push({
      id: `tx-inc-${i}`,
      title: e.title,
      amount: e.amount + Math.round(Math.random() * 100),
      date: new Date(now - Math.random() * NINETY_DAYS).toISOString(),
      category: e.category,
      type: "income",
      status: "completed",
    });
  });

  // Generate expense transactions
  EXPENSE_ENTRIES.forEach((e, i) => {
    const isHighValue = ["Tech", "Transport", "Entertainment"].includes(e.category);
    const base = isHighValue ? 120 : 30;
    const range = isHighValue ? 480 : 120;
    txs.push({
      id: `tx-exp-${i}`,
      title: e.title,
      amount: Math.floor(Math.random() * range) + base,
      date: new Date(now - Math.random() * NINETY_DAYS).toISOString(),
      category: e.category,
      type: "expense",
      status: Math.random() > 0.15 ? "completed" : "pending",
    });
  });

  return txs.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
};
