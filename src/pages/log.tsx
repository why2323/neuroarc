import { AppShell } from "@/components/layout/AppShell";
import { BehaviorEventForm } from "@/components/behavior/BehaviorEventForm";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useNeuroArc, getPhaseDescription } from "@/lib/hooks/useNeuroArc";

export default function LogPage() {
  const { events, patterns, meta, refresh } = useNeuroArc();
  const phaseInfo = getPhaseDescription(meta.phase);

  // Calculate quick stats from real data
  const lastEvent = events.length > 0 ? events[events.length - 1] : null;
  const lastLogDisplay = lastEvent 
    ? new Date(lastEvent.createdAt).toLocaleDateString(undefined, { weekday: 'short', hour: 'numeric', minute: '2-digit' })
    : "—";
  
  // Total events count (simpler than week calculation)
  const totalEvents = events.length;
  const patternsCount = patterns?.length ?? 0;

  const QUICK_STATS = [
    { 
      label: "Last log", 
      value: lastLogDisplay, 
      detail: lastEvent ? "Your most recent entry" : "Your first log will appear here" 
    },
    { 
      label: "Total logged", 
      value: totalEvents > 0 ? `${totalEvents}` : "—", 
      detail: totalEvents > 0 ? `${totalEvents} moment${totalEvents === 1 ? '' : 's'} captured` : "Your logs will appear here" 
    },
    { 
      label: "Patterns found", 
      value: patternsCount > 0 ? `${patternsCount}` : "—", 
      detail: patternsCount > 0 ? `${patternsCount} pattern${patternsCount === 1 ? '' : 's'} detected` : phaseInfo.encouragement 
    },
  ];

  return (
    <AppShell>
      <div className="flex flex-col gap-6">
        <div>
          <p className="text-xs uppercase tracking-[0.4em] text-muted-foreground">
            Quick capture
          </p>
          <h1 className="mt-2 text-2xl font-semibold text-foreground sm:text-3xl">
            Log a moment
          </h1>
          <p className="text-sm text-muted-foreground">
            Takes just a few seconds. Note what happened — motivation dip, impulse,
            win, or anything else. Don&apos;t overthink it.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
          <BehaviorEventForm onSuccess={refresh} />

          <Card className="rounded-3xl border border-border/70 bg-card/80">
            <CardHeader>
              <CardTitle>Your logging activity</CardTitle>
              <p className="text-sm text-muted-foreground">
                Every entry helps NeuroArc understand your rhythms better.
                Logs don&apos;t need to be perfect — just honest.
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              {QUICK_STATS.map((stat, index) => (
                <div key={stat.label}>
                  <p className="text-xs uppercase tracking-[0.4em] text-muted-foreground">
                    {stat.label}
                  </p>
                  <p className="mt-2 text-2xl font-semibold text-foreground">
                    {stat.value}
                  </p>
                  <p className="text-sm text-muted-foreground">{stat.detail}</p>
                  {index < QUICK_STATS.length - 1 && <Separator className="my-4" />}
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}

