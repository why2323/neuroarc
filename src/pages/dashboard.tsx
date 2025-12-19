import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/ui/card";
import { useNeuroArc, getPhaseDescription, getPhaseProgress } from "@/lib/hooks/useNeuroArc";

/**
 * Helper to get color class based on emotion
 */
function getEmotionColor(emotion: string): string {
  switch (emotion) {
    case "stress":
    case "anxiety":
      return "text-red-400";
    case "fatigue":
      return "text-orange-400";
    case "impulse":
      return "text-purple-400";
    case "motivation":
    case "content":
      return "text-emerald-400";
    case "avoidance":
      return "text-yellow-400";
    default:
      return "text-slate-400";
  }
}

/**
 * Helper to capitalize emotion name
 */
function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Generate phase-appropriate header copy
 */
function getHeaderCopy(phase: string, totalEvents: number): string {
  if (phase === "learning") {
    if (totalEvents === 0) return "Begin logging moments to see what emerges.";
    return "NeuroArc is observing your early entries.";
  }
  if (phase === "partial") {
    return "Early patterns are beginning to form.";
  }
  return "Your psychological patterns, visualized from your logs.";
}

/**
 * Generate reflection-mode observation for learning phase
 */
function getLearningReflection(patterns: Array<{ emotion: string; frequency: number }> | null, totalEvents: number): string {
  if (!patterns || patterns.length === 0 || totalEvents === 0) {
    return "Each moment you log helps NeuroArc understand how your behavior connects.";
  }
  
  const topPattern = patterns[0];
  if (topPattern.frequency >= 2) {
    return `Most of your early entries involve ${topPattern.emotion}. This is observation, not diagnosis.`;
  }
  return "Your entries are varied so far. NeuroArc is learning how your behavior connects.";
}

/**
 * Generate partial-phase observation with "so far" language
 */
function getPartialObservation(patterns: Array<{ emotion: string; frequency: number; recentDensity: number }> | null): string {
  if (!patterns || patterns.length === 0) {
    return "Patterns are beginning to take shape. Keep logging to see what emerges.";
  }
  
  const topPattern = patterns[0];
  if (patterns.length >= 2) {
    const second = patterns[1];
    return `So far, ${topPattern.emotion} appears most often, followed by ${second.emotion}.`;
  }
  return `So far, ${topPattern.emotion} appears frequently in your logs.`;
}

export default function DashboardPage() {
  const { patterns, cognitiveLoad, meta, isLoading } = useNeuroArc();
  const phaseInfo = getPhaseDescription(meta.phase);
  const progress = getPhaseProgress(meta.totalEvents);

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-white sm:text-4xl">
            Your Behavioral <span className="text-emerald-400">Patterns</span>
          </h1>
          <p className="mt-2 text-slate-400">
            {getHeaderCopy(meta.phase, meta.totalEvents)}
          </p>
        </div>

        {/* Phase Status Card */}
        <Card className="overflow-hidden rounded-3xl border border-white/5 bg-slate-900/50 p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-800 text-emerald-400">
                <div className="h-6 w-6 border-2 border-emerald-400/30 border-t-emerald-400 rounded-full" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white">{phaseInfo.title}</h3>
                <p className="text-sm text-slate-500">{meta.totalEvents} moments logged</p>
              </div>
            </div>
            <div className="rounded-full bg-slate-800 px-3 py-1 text-xs font-medium text-slate-300">
              {meta.phase === "stable" ? "Full insights" : `${progress.percentage}% to next phase`}
            </div>
          </div>

          <div className="mt-6">
            <p className="text-sm text-slate-400">{phaseInfo.description}</p>
            {meta.phase !== "stable" && (
              <div className="mt-4">
                <div className="h-2 w-full rounded-full bg-slate-800">
                  <div 
                    className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-400 transition-all"
                    style={{ width: `${progress.percentage}%` }}
                  />
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  {progress.current} / {progress.target} events for {progress.nextPhase} phase
                </p>
              </div>
            )}
          </div>
        </Card>

        {/* Pattern Signals - Phase Aware */}
        {meta.phase === "learning" ? (
          <Card className="rounded-3xl border border-white/5 bg-slate-900/50 p-6">
            <div className="flex flex-col items-center justify-center py-6 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-800 text-emerald-400/60">
                <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              </div>
              <h3 className="mt-4 text-lg font-semibold text-white">Reflection Mode</h3>
              <p className="mt-2 max-w-sm text-sm text-slate-400">
                {getLearningReflection(patterns, meta.totalEvents)}
              </p>
              {patterns && patterns.length > 0 && (
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  {patterns.slice(0, 3).map((signal) => (
                    <span key={signal.emotion} className="rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-400">
                      {capitalize(signal.emotion)} · {signal.frequency}×
                    </span>
                  ))}
                </div>
              )}
            </div>
          </Card>
        ) : meta.phase === "partial" ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-white">Emerging Patterns</h2>
              <span className="rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-400">Early observations</span>
            </div>
            <p className="text-sm text-slate-500">{getPartialObservation(patterns)}</p>
            {isLoading ? (
              <Card className="rounded-3xl border border-white/5 bg-slate-900/50 p-6">
                <p className="text-center text-slate-500">Observing patterns...</p>
              </Card>
            ) : patterns && patterns.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2">
                {patterns.slice(0, 6).map((signal) => (
                  <Card key={signal.emotion} className="rounded-2xl border border-white/5 bg-slate-900/50 p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`h-3 w-3 rounded-full ${getEmotionColor(signal.emotion).replace('text-', 'bg-')}`} />
                        <span className={`font-medium ${getEmotionColor(signal.emotion)}`}>
                          {capitalize(signal.emotion)}
                        </span>
                      </div>
                      <span className="text-sm text-slate-500">
                        {signal.frequency}× so far
                      </span>
                    </div>
                    {signal.recentDensity > 1 && (
                      <p className="mt-2 text-xs text-slate-500">
                        Appearing frequently in recent logs
                      </p>
                    )}
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="rounded-3xl border border-white/5 bg-slate-900/50 p-6">
                <p className="text-center text-slate-500">Patterns are forming. Keep logging to see what emerges.</p>
              </Card>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-white">Detected Patterns</h2>
            {isLoading ? (
              <Card className="rounded-3xl border border-white/5 bg-slate-900/50 p-6">
                <p className="text-center text-slate-500">Analyzing patterns...</p>
              </Card>
            ) : patterns && patterns.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2">
                {patterns.slice(0, 6).map((signal) => (
                  <Card key={signal.emotion} className="rounded-2xl border border-white/5 bg-slate-900/50 p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`h-3 w-3 rounded-full ${getEmotionColor(signal.emotion).replace('text-', 'bg-')}`} />
                        <span className={`font-medium ${getEmotionColor(signal.emotion)}`}>
                          {capitalize(signal.emotion)}
                        </span>
                      </div>
                      <span className="text-sm text-slate-500">
                        {signal.frequency}× logged
                      </span>
                    </div>
                    {signal.recentDensity > 1 && (
                      <p className="mt-2 text-xs text-slate-500">
                        Appearing ~{signal.recentDensity.toFixed(1)}/day recently
                      </p>
                    )}
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="rounded-3xl border border-white/5 bg-slate-900/50 p-6">
                <p className="text-center text-slate-500">No strong patterns detected yet. Keep logging!</p>
              </Card>
            )}
          </div>
        )}

        {/* Cognitive Load Preview - Phase Aware */}
        <Card className="rounded-3xl border border-white/5 bg-slate-900/50 p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-800 text-white">
              {cognitiveLoad ? (
                cognitiveLoad.level === "high" ? "🔴" : cognitiveLoad.level === "moderate" ? "🟡" : "🟢"
              ) : "📊"}
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white">Cognitive Load</h3>
              <p className="text-sm text-slate-500">
                {cognitiveLoad 
                  ? `${capitalize(cognitiveLoad.level)} intensity`
                  : meta.phase === "learning"
                    ? "Building baseline from your logs"
                    : "Early signal forming"
                }
              </p>
            </div>
          </div>
          
          <div className="mt-6">
            {cognitiveLoad ? (
              <>
                <div className="flex justify-between text-xs text-slate-500 mb-2">
                  <span>Rest</span>
                  <span>Flow</span>
                  <span>Strain</span>
                </div>
                <div className="h-3 w-full rounded-full bg-slate-800">
                  <div 
                    className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-purple-400 to-red-400 transition-all"
                    style={{ width: `${cognitiveLoad.score}%` }}
                  />
                </div>
              </>
            ) : (
              <>
                <p className="text-xs text-slate-500 mb-3">
                  {meta.phase === "learning"
                    ? "This metric becomes meaningful with more data points."
                    : "So far, there isn't enough variety to estimate load."
                  }
                </p>
                <div className="h-3 w-full rounded-full bg-slate-800">
                  <div className="h-full w-0 rounded-full bg-gradient-to-r from-purple-400 to-emerald-400" />
                </div>
              </>
            )}
          </div>
        </Card>
      </div>
    </AppShell>
  );
}

