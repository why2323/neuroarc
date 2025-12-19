import Link from "next/link";
import { ChevronRight, Compass, Radar, Waves, Zap } from "lucide-react";

import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const FEATURES = [
  {
    title: "Pattern Recognition",
    description:
      "See your motivation, energy, and focus patterns emerge over time as you log.",
    icon: Radar,
  },
  {
    title: "Trigger Detection",
    description:
      "Discover what situations lead to certain behaviors — so you can prepare.",
    icon: Compass,
  },
  {
    title: "Behavior Mapping",
    description:
      "Understand how your daily actions connect to the outcomes you care about.",
    icon: ChevronRight,
  },
  {
    title: "Mental Bandwidth",
    description:
      "Track when you're sharp versus stretched thin, based on your own logs.",
    icon: Waves,
  },
  {
    title: "Gentle Alerts",
    description:
      "Get notified when patterns suggest you might want to slow down or take action.",
    icon: Zap,
  },
];

export default function Home() {
  return (
    <AppShell>
      <section className="grid gap-8 lg:grid-cols-[3fr_2fr]">
        <div className="relative overflow-hidden rounded-[2.5rem] border border-white/10 bg-neuro-gradient p-6 text-white shadow-2xl shadow-purple-900/20 sm:p-12">
          <div className="absolute -top-24 -right-24 h-64 w-64 rounded-full bg-purple-500/20 blur-3xl" />
          <div className="absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-emerald-500/20 blur-3xl" />
          
          <div className="relative z-10">
            <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 w-fit backdrop-blur-md">
              <span className="flex h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
              <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-slate-200">
                Psychology Engine v2.0
              </p>
            </div>
            
            <h1 className="mt-6 text-4xl font-bold leading-[1.1] tracking-tight sm:text-6xl">
              Decode <span className="italic text-purple-200">the</span> mind. <br />
              <span className="text-emerald-400">Predict actions.</span>
            </h1>
            
            <p className="mt-6 max-w-xl text-lg text-slate-300 leading-relaxed">
              Your personal oracle. Learning your unique patterns to explain the 'why'
              behind everything you do.
            </p>
            
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button asChild size="lg" className="h-14 rounded-full bg-emerald-400 text-slate-900 hover:bg-emerald-300 px-8 text-base font-semibold shadow-[0_0_20px_rgba(52,211,153,0.3)] transition-all hover:scale-105">
                <Link href="/log">Start Logging</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-14 rounded-full border-white/20 bg-white/5 text-white hover:bg-white/10 px-8 text-base backdrop-blur-md transition-all hover:scale-105">
                <Link href="/dashboard">View Dashboard</Link>
              </Button>
            </div>
          </div>
        </div>
        <Card className="rounded-[2rem] border border-border/70 bg-card/80">
          <CardHeader>
            <CardDescription className="text-xs uppercase tracking-[0.4em]">
              How it works
            </CardDescription>
            <CardTitle className="text-2xl sm:text-3xl">
              Simple logging. Real insights.
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              No tracking or surveillance — just your own quick notes about how you feel
              and what you do. NeuroArc connects the dots over time.
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-2xl border border-dashed border-primary/30 bg-primary/5 p-4 text-sm text-muted-foreground">
              Your data stays yours. NeuroArc only knows what you choose to share —
              no background tracking, no device scraping.
            </div>
            <div className="grid grid-cols-1 gap-3 text-sm text-muted-foreground sm:grid-cols-2">
              <div className="rounded-xl bg-muted/40 p-3">
                <p className="text-xs uppercase tracking-wide">Your insights</p>
                <p className="mt-1 text-base text-foreground">—</p>
                <p className="text-xs">Start logging to see patterns</p>
              </div>
              <div className="rounded-xl bg-muted/40 p-3">
                <p className="text-xs uppercase tracking-wide">Focus windows</p>
                <p className="mt-1 text-base text-foreground">—</p>
                <p className="text-xs">Appear after a few days of logs</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="mt-8 space-y-6 sm:mt-12">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-foreground">
              Core Analysis
            </h2>
            <p className="text-sm text-muted-foreground">Deep Pattern Mapping</p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted/50">
            <Waves className="h-5 w-5 text-muted-foreground" />
          </div>
        </div>
        
        <div className="grid gap-4">
          {FEATURES.map((feature, i) => (
            <Card
              key={feature.title}
              className="group relative overflow-hidden rounded-[2rem] border border-white/5 bg-slate-900/50 p-1 transition-all hover:bg-slate-900/80 hover:shadow-lg"
            >
              <div className="flex items-center gap-5 p-4 sm:p-6">
                <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full ${
                  i === 0 ? "bg-emerald-500/10 text-emerald-400" :
                  i === 1 ? "bg-purple-500/10 text-purple-400" :
                  i === 2 ? "bg-blue-500/10 text-blue-400" :
                  "bg-slate-500/10 text-slate-400"
                }`}>
                  <feature.icon className="h-7 w-7" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-100 group-hover:text-white">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-slate-400 leading-snug">
                    {feature.description}
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>
    </AppShell>
  );
}
