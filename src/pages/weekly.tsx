import { AppShell } from "@/components/layout/AppShell";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useNeuroArc } from "@/lib/hooks/useNeuroArc";

/**
 * Get phase-appropriate header description
 */
function getHeaderDescription(phase: string, hasReport: boolean, totalEvents: number): string {
  if (hasReport) {
    return "Here's what NeuroArc observed from your logs this week.";
  }
  if (phase === "learning") {
    if (totalEvents === 0) {
      return "Weekly insights appear once you've logged for several days.";
    }
    return "NeuroArc is watching your early entries. A full report needs more time.";
  }
  if (phase === "partial") {
    return "Early observations are forming. A complete weekly report is building.";
  }
  return "Each week, NeuroArc summarizes patterns, triggers, and suggestions.";
}

/**
 * Get phase-appropriate empty state for summary card
 */
function getSummaryEmptyState(phase: string, totalEvents: number): { title: string; description: string } {
  if (phase === "learning") {
    if (totalEvents === 0) {
      return {
        title: "Waiting to observe",
        description: "Start logging moments. Weekly stories emerge from consistent entries."
      };
    }
    return {
      title: "Early days",
      description: `You've logged ${totalEvents} moment${totalEvents === 1 ? '' : 's'}. Weekly patterns become visible with more data over time.`
    };
  }
  if (phase === "partial") {
    return {
      title: "Patterns forming",
      description: "So far, your logs show varied activity. A complete story is taking shape."
    };
  }
  return {
    title: "No report yet",
    description: "Continue logging to generate your weekly summary."
  };
}

export default function WeeklyReportPage() {
  const { weeklySummary, patterns, meta } = useNeuroArc();
  
  const hasReport = weeklySummary !== null;
  const isStablePhase = meta.phase === "stable";

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <p className="text-xs uppercase tracking-[0.4em] text-muted-foreground">
            {meta.phase === "learning" ? "Early observations" : meta.phase === "partial" ? "Forming insights" : "Weekly review"}
          </p>
          <h1 className="mt-2 text-2xl font-semibold text-foreground sm:text-3xl">
            Your week at a glance
          </h1>
          <p className="text-sm text-muted-foreground">
            {getHeaderDescription(meta.phase, hasReport, meta.totalEvents)}
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
          <Card className="rounded-[2rem] border border-border/70">
            <CardHeader>
              <CardDescription className="text-xs uppercase tracking-[0.4em]">
                Summary
              </CardDescription>
              <CardTitle className="text-2xl">This week&apos;s story</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm text-muted-foreground">
              {hasReport ? (
                <>
                  <p className="text-foreground leading-relaxed">
                    {weeklySummary.dominantPatterns.length > 0 
                      ? `This week, your dominant patterns included: ${weeklySummary.dominantPatterns.join(", ")}.`
                      : "Your patterns this week were varied with no single dominant theme."
                    }
                  </p>
                  <div className="mt-4 flex items-center gap-4 text-xs text-muted-foreground">
                    <span>{weeklySummary.stats.totalEvents} moments logged</span>
                    <span>•</span>
                    <span>{weeklySummary.weekRange.start.toLocaleDateString()} - {weeklySummary.weekRange.end.toLocaleDateString()}</span>
                  </div>
                </>
              ) : (
                <div className="rounded-2xl border border-dashed border-muted-foreground/30 bg-muted/20 p-6 text-center">
                  <p className="font-medium text-foreground">{getSummaryEmptyState(meta.phase, meta.totalEvents).title}</p>
                  <p className="mt-2">
                    {getSummaryEmptyState(meta.phase, meta.totalEvents).description}
                  </p>
                  {/* Show early pattern observations in partial phase */}
                  {meta.phase === "partial" && patterns && patterns.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-muted-foreground/20">
                      <p className="text-xs text-muted-foreground mb-2">So far, you&apos;ve logged:</p>
                      <div className="flex flex-wrap justify-center gap-2">
                        {patterns.slice(0, 3).map((p) => (
                          <span key={p.emotion} className="rounded-full bg-muted/40 px-3 py-1 text-xs">
                            {p.emotion} ({p.frequency}×)
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="rounded-[2rem] border border-border/70">
            <CardHeader>
              <CardDescription className="text-xs uppercase tracking-[0.4em]">
                Trends
              </CardDescription>
              <CardTitle className="text-xl">Weekly patterns</CardTitle>
            </CardHeader>
            <CardContent>
              {hasReport && weeklySummary.dominantPatterns.length > 0 ? (
                <div className="space-y-3">
                  {weeklySummary.dominantPatterns.map((pattern: string, index: number) => (
                    <div key={index} className="flex items-center justify-between rounded-xl bg-muted/40 p-3">
                      <span className="font-medium text-foreground">{pattern}</span>
                    </div>
                  ))}
                </div>
              ) : patterns && patterns.length > 0 ? (
                /* Show early observations for learning/partial phases */
                <div className="space-y-3">
                  <p className="text-xs text-muted-foreground mb-2">
                    {meta.phase === "learning" ? "Early observations:" : "So far this week:"}
                  </p>
                  {patterns.slice(0, 4).map((pattern, index: number) => (
                    <div key={index} className="flex items-center justify-between rounded-xl bg-muted/40 p-3">
                      <span className="text-muted-foreground">{pattern.emotion}</span>
                      <span className="text-xs text-muted-foreground">{pattern.frequency}×</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex h-48 flex-col items-center justify-center rounded-2xl border border-dashed border-muted-foreground/30 bg-muted/20 px-4 text-center text-sm text-muted-foreground">
                  <p className="font-medium">
                    {meta.phase === "learning" ? "Watching" : "Forming"}
                  </p>
                  <p className="mt-2 text-xs">
                    {meta.phase === "learning" 
                      ? "Patterns will emerge as you log" 
                      : "Weekly patterns are taking shape"
                    }
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card className="rounded-3xl border border-border/70">
            <CardHeader>
              <CardTitle>Identified triggers</CardTitle>
              <CardDescription>What led to challenging moments.</CardDescription>
            </CardHeader>
            <CardContent>
              {hasReport && weeklySummary.notableTriggers.length > 0 ? (
                <div className="space-y-3">
                  {weeklySummary.notableTriggers.map((trigger: string, index: number) => (
                    <div key={index} className="rounded-2xl bg-muted/40 p-4 text-sm text-foreground">
                      {trigger}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-muted-foreground/30 bg-muted/20 p-4 text-center">
                  <p className="text-sm text-muted-foreground">
                    {meta.phase === "learning" 
                      ? "Trigger patterns emerge with consistent logging over time." 
                      : meta.phase === "partial"
                        ? "So far, no clear trigger patterns. This insight needs more data."
                        : "No specific triggers identified this week."
                    }
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="rounded-3xl border border-border/70">
            <CardHeader>
              <CardTitle>{isStablePhase ? "Risk windows" : "Time patterns"}</CardTitle>
              <CardDescription>
                {isStablePhase ? "Times that tend to be harder." : "When you tend to log."}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {hasReport && weeklySummary.riskWindows.length > 0 ? (
                <div className="space-y-3">
                  {weeklySummary.riskWindows.map((riskWindow: string, index: number) => (
                    <div key={index} className="rounded-2xl border border-dashed border-orange-500/30 bg-orange-500/10 p-4 text-sm text-foreground">
                      {riskWindow}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-muted-foreground/30 bg-muted/20 p-4 text-center">
                  <p className="text-sm text-muted-foreground">
                    {meta.phase === "learning"
                      ? "Time patterns emerge as you log at different times."
                      : meta.phase === "partial"
                        ? "So far, timing patterns are scattered. More data will reveal windows."
                        : "No specific timing patterns identified this week."
                    }
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Only show suggestions in stable phase */}
        {isStablePhase ? (
          <Card className="rounded-3xl border border-border/70">
            <CardHeader>
              <CardTitle>Suggested adjustments</CardTitle>
              <CardDescription>
                Small changes that might help based on your patterns.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {hasReport && weeklySummary.recommendations.length > 0 ? (
                <div className="space-y-4">
                  {weeklySummary.recommendations.map((recommendation: string, index: number) => (
                    <div key={index}>
                      <p className="text-sm text-foreground">{recommendation}</p>
                      {index < weeklySummary.recommendations.length - 1 && (
                        <Separator className="my-4" />
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-muted-foreground/30 bg-muted/20 p-4 text-center">
                  <p className="text-sm text-muted-foreground">
                    No specific recommendations this week.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        ) : (
          /* Learning/Partial: Show what NeuroArc is learning, not suggestions */
          <Card className="rounded-3xl border border-border/70">
            <CardHeader>
              <CardTitle>What NeuroArc is learning</CardTitle>
              <CardDescription>
                Observations from your early entries.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-2xl border border-dashed border-muted-foreground/30 bg-muted/20 p-4">
                <p className="text-sm text-muted-foreground text-center">
                  {meta.phase === "learning" 
                    ? "NeuroArc is watching how your emotional states connect. Suggestions appear after more consistent logging."
                    : "Patterns are forming. Personalized suggestions will appear once there's enough data to be meaningful."
                  }
                </p>
                {patterns && patterns.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-muted-foreground/20 text-center">
                    <p className="text-xs text-muted-foreground mb-2">
                      {meta.phase === "learning" ? "Currently tracking:" : "Early patterns detected:"}
                    </p>
                    <p className="text-sm text-foreground">
                      {patterns.slice(0, 3).map(p => p.emotion).join(", ")}
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </AppShell>
  );
}

