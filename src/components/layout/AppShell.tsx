import type { ReactNode } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";

import { BottomNav } from "@/components/layout/BottomNav";
import { Navbar } from "@/components/layout/Navbar";
import { Sidebar } from "@/components/layout/Sidebar";
import { Button } from "@/components/ui/button";

interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  return (
    <div className="flex min-h-screen bg-slate-950 text-white relative">
      <Sidebar />
      <div className="flex flex-1 flex-col relative">
        <Navbar />
        <main className="relative z-10 flex-1 px-4 py-8 pb-20 sm:px-8 sm:pb-8 smooth-scroll">
          <div className="relative z-10 optimize-render">{children}</div>
        </main>
        
        {/* Mobile FAB */}
        <div className="fixed bottom-20 right-4 z-50 lg:hidden">
           <Button 
             asChild 
             size="icon" 
             className="h-16 w-16 rounded-full bg-gradient-to-r from-emerald-500 to-cyan-500 text-white shadow-2xl shadow-emerald-500/40 hover:shadow-emerald-500/60 hover:scale-110 active:scale-95 transition-all duration-300"
           >
              <Link href="/log" className="relative z-10">
                 <Plus className="h-7 w-7" />
                 <span className="sr-only">Log Event</span>
              </Link>
           </Button>
        </div>

        <BottomNav />
      </div>
    </div>
  );
}

