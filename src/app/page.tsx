import { BentoGrid } from "@/components/dashboard/BentoGrid";
import { CommandPalette } from "@/components/CommandPalette";

export default function Home() {
  return (
    <main className="relative min-h-screen">
      <CommandPalette />
      <BentoGrid />
    </main>
  );
}
