import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Transaction, generateMockTransactions } from "@/lib/mockData";
import { validateTransaction } from "@/lib/schema";

export type Role = "Viewer" | "Admin";

export type AuditLogEntry = {
  id: string;
  action: string;
  user: Role;
  timestamp: string;
  details: string;
};

interface DashboardState {
  role: Role;
  setRole: (role: Role) => void;

  transactions: Transaction[];
  addTransaction: (tx: Transaction) => void;
  deleteTransaction: (id: string) => void;

  ghostTransaction: Transaction | null;
  setGhostTransaction: (tx: Transaction | null) => void;

  searchQuery: string;
  setSearchQuery: (query: string) => void;

  auditLogs: AuditLogEntry[];
  addAuditLog: (action: string, details: string) => void;
}

export const useDashboard = create<DashboardState>()(
  persist(
    (set, get) => ({
      role: "Viewer",
      setRole: (role) => {
        set({ role });
        get().addAuditLog("ROLE_SWITCH", `System morph initiated. Elevating permissions to ${role}.`);
      },

      transactions: generateMockTransactions(),
      addTransaction: (tx) => {
        // Enforce strong validation using Zod
        const parsed = validateTransaction(tx);
        if (!parsed.success) {
          get().addAuditLog("TX_INJECTION_REJECTED", `Validation failed: ${parsed.error.issues[0].message}`);
          console.error("Zod Validation Failed", parsed.error.issues);
          return;
        }

        set((state) => ({ transactions: [tx, ...state.transactions] }));
        get().addAuditLog("TX_ADDED", `Transaction ${tx.id} mapped to database by ${get().role}.`);
      },
      deleteTransaction: (id) => {
        set((state) => ({
          transactions: state.transactions.filter((tx) => tx.id !== id),
        }));
        get().addAuditLog("TX_DELETED", `Transaction ${id} purged successfully from ledger.`);
      },

      ghostTransaction: null,
      setGhostTransaction: (tx) => {
        set({ ghostTransaction: tx });
        get().addAuditLog("SIMULATION_EXECUTED", tx ? `Ghost transaction projected into simulation cache.` : `Simulation cache purged.`);
      },

      searchQuery: "",
      setSearchQuery: (query) => set({ searchQuery: query }),

      auditLogs: [],
      addAuditLog: (action, details) => {
        const log: AuditLogEntry = {
          id: `log-${Date.now()}-${Math.random().toString(36).substring(7)}`,
          action,
          user: get().role,
          timestamp: new Date().toISOString(),
          details,
        };
        set((state) => ({ auditLogs: [log, ...state.auditLogs].slice(0, 50) })); // Keep last 50 logs
      }
    }),
    {
      name: "obsidian-ledger-storage",
      partialize: (state) => ({ role: state.role, auditLogs: state.auditLogs }), 
    }
  )
);
