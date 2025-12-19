import { AppShell } from "@/components/layout/AppShell";
import { Card } from "@/components/ui/card";
import { useNeuroArc } from "@/lib/hooks/useNeuroArc";

/**
 * Get level color styling
 */
function getLevelColor(level: "low" | "moderate" | "high"): string {
  switch (level) {
    case "low":
      return "text-emerald-400";
    case "moderate":
      return "text-purple-400";
    case "high":
      return "text-red-400";
  }
}

/**
 * Get level background color
 */
function getLevelBg(level: "low" | "moderate" | "high"): string {
  switch (level) {
    case "low":
      return "bg-emerald-500/10";
    case "moderate":
      return "bg-purple-500/10";
    case "high":
      return "bg-red-500/10";
  }
}

/**
 * Capitalize helper
 */
function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Get phase-appropriate subtitle for cognitive load page
 */
function getLoadSubtitle(phase: string, hasCognitiveLoad: boolean): string {
  if (hasCognitiveLoad) return "Based on your recent activity";
  if (phase === "learning") return "NeuroArc is observing your mental state signals";
  if (phase === "partial") return "Early patterns are forming";
  return "Analysis based on your logs";
}

/**
 * Get phase-appropriate empty state message
 */
function getEmptyStateMessage(phase: string, totalEvents: number): string {
  if (phase === "learning") {
    if (totalEvents === 0) {
      return "Start logging moments to help NeuroArc understand your cognitive patterns.";
    }
    return "Your early logs are being observed. Cognitive load becomes clearer with varied entries.";
  }
  if (phase === "partial") {
    return "So far, your logs show varied states. A stable load estimate is forming.";
  }
  return "Continue logging to refine this metric.";
}

export default function CognitiveLoadPage() {
  const { cognitiveLoad, patterns, meta } = useNeuroArc();

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-4xl font-sans text-white">
            Cognitive <br />
            <span className="italic text-emerald-400">Load Index</span>
          </h1>
          <div className="mt-2 flex items-center gap-2">
             <div className="h-px w-8 bg-slate-600" />
             <p className="text-xs italic text-slate-400">
               {getLoadSubtitle(meta.phase, !!cognitiveLoad)}
             </p>
          </div>
        </div>

        <Card className="relative overflow-hidden rounded-[2.5rem] border border-white/5 bg-slate-900/80 p-8 shadow-2xl">
          {cognitiveLoad ? (
            <>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-slate-400">Current load</p>
                  <p className="text-[10px] text-slate-600">
                    {meta.totalEvents} moments analyzed
                  </p>
                </div>
                <div className={`rounded-full px-3 py-1 text-xs font-bold ${getLevelBg(cognitiveLoad.level)} ${getLevelColor(cognitiveLoad.level)}`}>
                  {capitalize(cognitiveLoad.level)} load
                </div>
              </div>
              
              <div className="mt-8 text-center">
                <h2 className="font-sans text-8xl text-white">
                  {cognitiveLoad.score}<span className="text-4xl text-slate-600 italic">/100</span>
                </h2>
                <p className={`mt-2 text-lg font-medium ${getLevelColor(cognitiveLoad.level)}`}>
                  {capitalize(cognitiveLoad.level)} intensity
                </p>
              </div>
              
              <div className="mt-12 space-y-2">
                <div className="h-3 w-full overflow-hidden rounded-full bg-slate-800">
                  <div 
                    className="h-full bg-gradient-to-r from-emerald-400 via-purple-400 to-red-400 transition-all duration-500" 
                    style={{ width: `${cognitiveLoad.score}%` }}
                  />
                </div>
                <div className="flex justify-between text-[10px] uppercase tracking-wider text-slate-500">
                  <span>Rest</span>
                  <span>Flow</span>
                  <span>Strain</span>
                </div>
              </div>
              
              {cognitiveLoad.explanation && (
                <div className="mt-8 rounded-2xl border border-white/5 bg-white/5 p-4 backdrop-blur-sm">
                  <div className="flex gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-500/20 text-purple-300">
                      ✨
                    </div>
                    <p className="text-sm leading-snug text-slate-300">
                      {cognitiveLoad.explanation}
                    </p>
                  </div>
                </div>
              )}
            </>
          ) : (
            <>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-slate-400">
                    {meta.phase === "learning" ? "Observing" : "Forming estimate"}
                  </p>
                  <p className="text-[10px] text-slate-600">{meta.totalEvents} moments logged</p>
                </div>
                <div className="rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-500">
                  {meta.phase === "learning" ? "Reflection mode" : "Early signal"}
                </div>
              </div>
              
              <div className="mt-8 text-center">
                <h2 className="font-sans text-8xl text-white">
                  —<span className="text-4xl text-slate-600 italic">/100</span>
                </h2>
                <p className="mt-2 text-lg font-medium text-slate-500">
                  {meta.phase === "learning" 
                    ? "Building baseline" 
                    : "Signal forming"
                  }
                </p>
              </div>
              
              <div className="mt-12 space-y-2">
                <div className="h-3 w-full overflow-hidden rounded-full bg-slate-800">
                  <div className="h-full w-0 bg-gradient-to-r from-emerald-400 via-purple-400 to-slate-800" />
                </div>
                <div className="flex justify-between text-[10px] uppercase tracking-wider text-slate-500">
                  <span>Rest</span>
                  <span>Flow</span>
                  <span>Strain</span>
                </div>
              </div>
              
              <div className="mt-8 rounded-2xl border border-white/5 bg-white/5 p-4 backdrop-blur-sm">
                <div className="flex gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-700/50 text-slate-400">
                    {meta.phase === "learning" ? "👁️" : "📊"}
                  </div>
                  <p className="text-sm leading-snug text-slate-400">
                    {getEmptyStateMessage(meta.phase, meta.totalEvents)}
                  </p>
                </div>
              </div>
              
              {/* Show observed emotions in learning/partial phase */}
              {patterns && patterns.length > 0 && (
                <div className="mt-6 pt-6 border-t border-white/5">
                  <p className="text-xs text-slate-500 mb-3">
                    {meta.phase === "learning" 
                      ? "Emotions observed in your logs:" 
                      : "So far, these emotions appear in your logs:"
                    }
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {patterns.slice(0, 4).map((p) => (
                      <span key={p.emotion} className="rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-400">
                        {capitalize(p.emotion)}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </Card>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-sans text-white">Contributing factors</h3>
          </div>
          
          {cognitiveLoad && cognitiveLoad.contributors.length > 0 ? (
            cognitiveLoad.contributors.map((contributor: string, index: number) => (
              <Card key={index} className="flex items-center justify-between rounded-2xl border border-white/5 bg-slate-900/50 p-4">
                <div className="flex items-center gap-4">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${getLevelBg(cognitiveLoad.level)}`}>
                    <div className={`h-4 w-4 rounded-full border-2 ${getLevelColor(cognitiveLoad.level).replace('text-', 'border-')}`} />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Contributing factor</p>
                    <p className="font-sans text-base text-slate-300">
                      {contributor}
                    </p>
                  </div>
                </div>
              </Card>
            ))
          ) : (
            <Card className="flex items-center justify-between rounded-2xl border border-white/5 bg-slate-900/50 p-4">
              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-800 text-slate-500">
                  <div className="h-4 w-4 rounded-full border-2 border-slate-600" />
                </div>
                <div>
                  <p className="text-xs text-slate-500">
                    {meta.phase === "learning" ? "Observing" : "Early analysis"}
                  </p>
                  <p className="font-sans text-base text-slate-400">
                    {meta.phase === "learning" 
                      ? "Factors emerge with more varied entries" 
                      : "Contributing factors are taking shape"
                    }
                  </p>
                </div>
              </div>
            </Card>
          )}
        </div>

        {/* Removed recommendation card - don't fabricate suggestions */}
      </div>
    </AppShell>
  );
}

