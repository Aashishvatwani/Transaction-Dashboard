import { Category } from "@/lib/schema";

export type Transaction = {
  id: string;
  title: string;
  amount: number;
  date: string;
  category: Category;
  status: "completed" | "pending";
  isGhost?: boolean;
};

export const generateMockTransactions = (): Transaction[] => {
  const titles = ["Uber Trip", "Waitrose Stores", "Netflix Sub", "Apple Store", "Amazon Order", "Spotify Premium", "Whole Foods Market", "Flight to Tokyo", "Cinema Tickets", "Gym Membership", "Joe and the Juice", "Electric Utility", "Water Supply", "Fiber Internet", "Steakhouse Dinner", "Shell Station Gas", "Four Seasons Hotel", "Museum Admission", "Train to London", "Phone Bill AT&T", "Haircut Salon", "Local Grocery", "Game Stop Purchase", "Book Store", "Parking Garage"];
  
  const txs: Transaction[] = [];
  const now = Date.now();
  for (let i = 0; i < 25; i++) {
    const title = titles[i % titles.length];
    
    // Abstracted categorical mapping for high realism
    let category: Category = "Other";
    if (["Uber", "Flight", "Train", "Gas", "Parking"].some(k => title.includes(k))) category = "Transport";
    else if (["Waitrose", "Whole Foods", "Dinner", "Juice", "Grocery"].some(k => title.includes(k))) category = "Food";
    else if (["Netflix", "Spotify", "Gym", "Internet", "Water", "Electric", "Phone"].some(k => title.includes(k))) category = "Subscriptions";
    else if (["Apple", "Amazon", "Game"].some(k => title.includes(k))) category = "Tech";
    else if (["Cinema", "Hotel", "Museum", "Book"].some(k => title.includes(k))) category = "Entertainment";

    txs.push({
      id: `tx-init-${i}`,
      title,
      amount: Math.floor(Math.random() * (category === "Tech" || category === "Transport" ? 500 : 150)) + 5.99,
      date: new Date(now - Math.random() * 1000 * 60 * 60 * 24 * 30).toISOString(),
      category,
      status: "completed"
    });
  }

  // Sort descending by date natively
  return txs.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
};
