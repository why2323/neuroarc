import Link from "next/link";
import { useRouter } from "next/router";
import {
  Activity,
  AlertTriangle,
  Brain,
  ChartSpline,
  Home,
  ListChecks,
  Radar,
  Waves,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export const NAV_ITEMS = [
  { label: "Home", href: "/", icon: Home },
  { label: "Log Event", href: "/log", icon: ListChecks },
  { label: "Dashboard", href: "/dashboard", icon: ChartSpline },
  { label: "Insights", href: "/insights", icon: Brain },
  { label: "Cognitive Load", href: "/load", icon: Waves },
  { label: "Alerts", href: "/alerts", icon: AlertTriangle },
  { label: "Weekly Report", href: "/weekly", icon: Radar },
];

export function Sidebar({ className }: { className?: string }) {
  const router = useRouter();

  return (
    <aside
      className={cn(
        "hidden w-72 flex-col border-r border-white/10 bg-slate-950/90 backdrop-blur-xl px-6 py-8 lg:flex relative gpu-accelerate",
        "before:absolute before:inset-0 before:bg-gradient-to-b before:from-purple-500/5 before:via-cyan-500/3 before:to-indigo-500/5 before:pointer-events-none",
        className
      )}
    >
      <div className="relative z-10 flex items-center gap-3 mb-2">
        <div className="relative group">
          <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-2xl blur opacity-30 group-hover:opacity-50 transition duration-300"></div>
          <div className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-600/20 to-indigo-600/20 border border-purple-500/30">
            <Brain className="h-6 w-6 text-purple-400 group-hover:scale-110 transition-transform duration-300" />
          </div>
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.4em] text-slate-400 font-bold">
            NeuroArc
          </p>
        </div>
      </div>

      <nav className="relative z-10 mt-10 space-y-2">
        {NAV_ITEMS.map((item) => {
          const isActive =
            item.href === "/"
              ? router.pathname === "/"
              : router.pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group relative flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition-colors duration-150",
                isActive
                  ? "bg-gradient-to-r from-purple-500/20 via-cyan-500/10 to-indigo-500/20 text-white shadow-lg shadow-purple-500/20 border border-purple-500/30 scale-105"
                  : "text-slate-400 hover:bg-white/5 hover:text-white hover:translate-x-1 border border-transparent"
              )}
            >
              {isActive && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-gradient-to-b from-purple-500 via-cyan-400 to-indigo-500 rounded-r-full gpu-accelerate"></div>
              )}
              <item.icon
                className={cn(
                  "h-5 w-5 transition-colors duration-150",
                  isActive
                    ? "text-purple-400"
                    : "text-slate-500 group-hover:text-cyan-400"
                )}
              />
              <span className="relative z-10">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <Card className="relative z-10 mt-10 rounded-3xl border border-purple-500/30 bg-gradient-to-br from-purple-500/10 via-cyan-500/5 to-indigo-500/10 p-6 text-sm backdrop-blur-xl gpu-accelerate">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 via-cyan-500/3 to-indigo-500/5 rounded-3xl"></div>
        <div className="relative z-10">
          <p className="text-xs font-bold uppercase tracking-wide text-purple-400 mb-2">
            Behavioral Signature
          </p>
          <p className="mt-2 text-base text-white leading-relaxed">
            NeuroArc is mapping your decision fatigue, motivation cycles, and
            relapse risk in real-time.
          </p>
          <Button className="mt-4 w-full group" asChild>
            <Link href="/dashboard" className="relative z-10">
              <span className="relative z-10">View Dashboard</span>
            </Link>
          </Button>
        </div>
      </Card>

      <div className="relative z-10 mt-auto flex items-center gap-3 rounded-2xl bg-slate-900/60 border border-white/5 px-4 py-3 text-xs backdrop-blur-sm">
        <div className="relative">
          <Activity className="h-4 w-4 text-emerald-400 animate-pulse" />
          <div className="absolute inset-0 bg-emerald-400/20 blur-md"></div>
        </div>
        <div>
          <p className="font-semibold uppercase tracking-wide text-white">System state</p>
          <p className="text-slate-400">Stable • Learning signature</p>
        </div>
      </div>
    </aside>
  );
}

