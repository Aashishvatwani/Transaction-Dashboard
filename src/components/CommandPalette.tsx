"use client";

import { useEffect, useState } from "react";
import { Command } from "cmdk";
import { useDashboard } from "@/store/useDashboard";
import { Transaction } from "@/lib/mockData";
import { Ghost, Search, UserCircle, Download, BarChart3 } from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";
import * as VisuallyHidden from "@radix-ui/react-visually-hidden";

function exportJSON(transactions: Transaction[]) {
  const blob = new Blob([JSON.stringify(transactions, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "obsidian-ledger-export.json";
  a.click();
  URL.revokeObjectURL(url);
}

function exportCSV(transactions: Transaction[]) {
  const header = ["ID", "Title", "Type", "Category", "Amount", "Date", "Status"];
  const rows = transactions.map((tx: Transaction) => [
    tx.id, tx.title, tx.type ?? "expense", tx.category,
    tx.amount.toFixed(2), new Date(tx.date).toLocaleDateString(), tx.status,
  ]);
  const csv = [header, ...rows].map(r => r.join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "obsidian-ledger-transactions.csv";
  a.click();
  URL.revokeObjectURL(url);
}

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const { setRole, role, setGhostTransaction, transactions, setSearchQuery } = useDashboard();

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen(open => !open);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#050505]/80 backdrop-blur-md">
          <Dialog.Content className="w-full max-w-xl glass-panel rounded-2xl overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.8)] ring-1 ring-white/10 flex flex-col outline-none">

            <VisuallyHidden.Root>
              <Dialog.Title>Command Menu</Dialog.Title>
              <Dialog.Description>Global shortcuts and filters for the Obsidian Ledger dashboard</Dialog.Description>
            </VisuallyHidden.Root>

            <Command label="Global Command Menu" className="flex-1 w-full bg-transparent flex flex-col">
              <div className="flex items-center px-4 border-b border-white/10">
                <Search className="w-5 h-5 text-white/50 mr-2" />
                <Command.Input
                  placeholder="Type a command or filter transactions..."
                  className="flex-1 bg-transparent py-4 outline-none text-white placeholder:text-white/30 font-sans"
                  onValueChange={(val) => setSearchQuery(val)}
                />
              </div>
              <Command.List className="max-h-[350px] overflow-y-auto p-2
                [&::-webkit-scrollbar]:w-1.5
                [&::-webkit-scrollbar-track]:bg-transparent
                [&::-webkit-scrollbar-thumb]:bg-white/10
                [&::-webkit-scrollbar-thumb]:rounded-full
              ">
                <Command.Empty className="p-4 text-center text-sm text-white/50">No results found.</Command.Empty>

                <Command.Group heading="Role Access" className="text-[10px] uppercase tracking-widest text-white/40 font-mono px-2 py-3">
                  <Command.Item
                    onSelect={() => { setRole("Admin"); setOpen(false); }}
                    className="flex items-center gap-2 px-3 py-3 rounded-md hover:bg-white/10 cursor-pointer text-sm text-white aria-selected:bg-white/10 transition-colors"
                  >
                    <UserCircle className="w-4 h-4 text-[var(--accent-lime)]" />
                    Switch to Admin Mode
                  </Command.Item>
                  <Command.Item
                    onSelect={() => { setRole("Viewer"); setOpen(false); }}
                    className="flex items-center gap-2 px-3 py-3 rounded-md hover:bg-white/10 cursor-pointer text-sm text-white aria-selected:bg-white/10 transition-colors"
                  >
                    <UserCircle className="w-4 h-4 text-white/70" />
                    Switch to Viewer Mode
                  </Command.Item>
                </Command.Group>

                {role === "Admin" && (
                  <Command.Group heading="Simulations" className="text-[10px] uppercase tracking-widest text-white/40 font-mono px-2 py-3 border-t border-white/5">
                    <Command.Item
                      onSelect={() => {
                        setGhostTransaction({
                          id: "ghost-1",
                          amount: 1999,
                          category: "Tech",
                          date: new Date().toISOString(),
                          status: "completed",
                          title: "MacBook Pro M4 Max",
                          type: "expense",
                          isGhost: true,
                        });
                        setOpen(false);
                      }}
                      className="flex items-center gap-2 px-3 py-3 rounded-md hover:bg-white/10 cursor-pointer text-sm text-white aria-selected:bg-white/10 transition-colors"
                    >
                      <Ghost className="w-4 h-4 text-[var(--accent-lime)]" />
                      Simulate $1,999 MacBook Purchase
                    </Command.Item>
                    <Command.Item
                      onSelect={() => { setGhostTransaction(null); setOpen(false); }}
                      className="flex items-center gap-2 px-3 py-3 rounded-md hover:bg-white/10 cursor-pointer text-sm text-white aria-selected:bg-white/10 transition-colors"
                    >
                      <Ghost className="w-4 h-4 text-red-500" />
                      Clear Simulation
                    </Command.Item>
                  </Command.Group>
                )}

                <Command.Group heading="Data Operations" className="text-[10px] uppercase tracking-widest text-white/40 font-mono px-2 py-3 border-t border-white/5">
                  <Command.Item
                    onSelect={() => { exportCSV(transactions); setOpen(false); }}
                    className="flex items-center gap-2 px-3 py-3 rounded-md hover:bg-white/10 cursor-pointer text-sm text-white aria-selected:bg-white/10 transition-colors"
                  >
                    <Download className="w-4 h-4 text-white/70" />
                    Export as CSV
                  </Command.Item>
                  <Command.Item
                    onSelect={() => { exportJSON(transactions); setOpen(false); }}
                    className="flex items-center gap-2 px-3 py-3 rounded-md hover:bg-white/10 cursor-pointer text-sm text-white aria-selected:bg-white/10 transition-colors"
                  >
                    <BarChart3 className="w-4 h-4 text-white/70" />
                    Export as JSON
                  </Command.Item>
                </Command.Group>

              </Command.List>
            </Command>
          </Dialog.Content>
        </Dialog.Overlay>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
