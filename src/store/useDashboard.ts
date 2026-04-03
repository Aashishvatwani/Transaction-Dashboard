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

// ─── Security constants ────────────────────────────────────────────────────
const MAX_AMOUNT = 1_000_000;         // Hard cap per transaction
const RATE_LIMIT_WINDOW_MS = 60_000;  // 1 minute
const RATE_LIMIT_MAX = 10;            // Maximum adds per window

/** Strip control characters and HTML tags to prevent XSS. */
function sanitizeString(raw: string): string {
  return raw
    .replace(/<[^>]*>/g, "")          // strip HTML tags
    .replace(/[^\x20-\x7E\u00A0-\uFFFF]/g, "") // strip control chars
    .trim()
    .slice(0, 200);                    // hard length limit
}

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

  filterCategory: string;
  setFilterCategory: (cat: string) => void;

  filterType: "all" | "income" | "expense";
  setFilterType: (t: "all" | "income" | "expense") => void;

  sortKey: "date" | "amount";
  sortDir: "asc" | "desc";
  setSortKey: (k: "date" | "amount") => void;
  setSortDir: (d: "asc" | "desc") => void;

  auditLogs: AuditLogEntry[];
  addAuditLog: (action: string, details: string) => void;

  // Internal rate-limit tracker (not persisted)
  _addTimestamps: number[];
}

export const useDashboard = create<DashboardState>()(
  persist(
    (set, get) => ({
      role: "Viewer",
      setRole: (role) => {
        set({ role });
        get().addAuditLog("ROLE_SWITCH", `Permissions changed to ${role}.`);
      },

      transactions: generateMockTransactions(),

      addTransaction: (tx) => {
        // ── 1. Role guard ─────────────────────────────────────────────────
        if (get().role !== "Admin") {
          get().addAuditLog(
            "SECURITY_VIOLATION",
            `Unauthorized add attempt by ${get().role}. Action blocked.`
          );
          console.warn("[Security] addTransaction blocked: insufficient role");
          return;
        }

        // ── 2. Rate limit ─────────────────────────────────────────────────
        const now = Date.now();
        const window = (get()._addTimestamps ?? []).filter(
          (t) => now - t < RATE_LIMIT_WINDOW_MS
        );
        if (window.length >= RATE_LIMIT_MAX) {
          get().addAuditLog(
            "RATE_LIMIT_EXCEEDED",
            `Too many adds (${RATE_LIMIT_MAX}/${Math.round(RATE_LIMIT_WINDOW_MS / 1000)}s). Request dropped.`
          );
          console.warn("[Security] addTransaction rate limited");
          return;
        }
        set({ _addTimestamps: [...window, now] });

        // ── 3. Input sanitization ─────────────────────────────────────────
        const sanitizedTx: Transaction = {
          ...tx,
          title: sanitizeString(tx.title),
          id: `tx-${now}-${Math.random().toString(36).slice(2, 7)}`,
        };

        // ── 4. Amount cap ─────────────────────────────────────────────────
        let capped = false;
        if (sanitizedTx.amount > MAX_AMOUNT) {
          sanitizedTx.amount = MAX_AMOUNT;
          capped = true;
          get().addAuditLog(
            "AMOUNT_CAPPED",
            `Amount clamped to $${MAX_AMOUNT.toLocaleString()} (requested: $${tx.amount}).`
          );
        }

        // ── 5. Schema validation (Zod) ────────────────────────────────────
        const parsed = validateTransaction(sanitizedTx);
        if (!parsed.success) {
          get().addAuditLog(
            "TX_INJECTION_REJECTED",
            `Schema validation failed: ${parsed.error.issues[0].message}`
          );
          console.error("[Security] Zod validation failed", parsed.error.issues);
          return;
        }

        // ── 6. Commit ─────────────────────────────────────────────────────
        set((state) => ({ transactions: [sanitizedTx, ...state.transactions] }));
        get().addAuditLog(
          "TX_ADDED",
          `"${sanitizedTx.title}" — $${sanitizedTx.amount.toFixed(2)} [${sanitizedTx.type}]${capped ? " (amount capped)" : ""}`
        );
      },

      deleteTransaction: (id) => {
        // ── Role guard ────────────────────────────────────────────────────
        if (get().role !== "Admin") {
          get().addAuditLog(
            "SECURITY_VIOLATION",
            `Unauthorized delete attempt (${id}) by ${get().role}. Blocked.`
          );
          return;
        }
        const tx = get().transactions.find((t) => t.id === id);
        set((state) => ({
          transactions: state.transactions.filter((t) => t.id !== id),
        }));
        get().addAuditLog(
          "TX_DELETED",
          `"${tx?.title ?? id}" deleted by Admin.`
        );
      },

      ghostTransaction: null,
      setGhostTransaction: (tx) => {
        set({ ghostTransaction: tx });
        get().addAuditLog(
          "SIMULATION_EXECUTED",
          tx
            ? `Ghost txn injected: "${tx.title}" $${tx.amount}`
            : "Simulation cache cleared."
        );
      },

      searchQuery: "",
      setSearchQuery: (query) => set({ searchQuery: query }),

      filterCategory: "all",
      setFilterCategory: (cat) => set({ filterCategory: cat }),

      filterType: "all",
      setFilterType: (t) => set({ filterType: t }),

      sortKey: "date",
      sortDir: "desc",
      setSortKey: (k) => set({ sortKey: k }),
      setSortDir: (d) => set({ sortDir: d }),

      auditLogs: [],
      addAuditLog: (action, details) => {
        const log: AuditLogEntry = {
          id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          action,
          user: get().role,
          timestamp: new Date().toISOString(),
          details,
        };
        set((state) => ({
          auditLogs: [log, ...state.auditLogs].slice(0, 50),
        }));
      },

      _addTimestamps: [],
    }),
    {
      name: "obsidian-ledger-v2",
      // Only persist role and audit logs — transactions are regenerated fresh,
      // _addTimestamps must NOT persist (rate limit resets on reload)
      partialize: (state) => ({
        role: state.role,
        auditLogs: state.auditLogs,
      }),
    }
  )
);
