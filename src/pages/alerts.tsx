import {
  ArrowLeft,
  AlertTriangle,
  Clock,
  MoreHorizontal,
  ShieldAlert,
  SlidersHorizontal,
} from "lucide-react";
import Link from "next/link";

import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useNeuroArc } from "@/lib/hooks/useNeuroArc";

/**
 * Get severity color based on warning severity
 */
function getSeverityColor(severity: "low" | "medium" | "high"): string {
  switch (severity) {
    case "low":
      return "text-yellow-400";
    case "medium":
      return "text-orange-400";
    case "high":
      return "text-red-400";
  }
}

function getSeverityBg(severity: "low" | "medium" | "high"): string {
  switch (severity) {
    case "low":
      return "bg-yellow-500/20";
    case "medium":
      return "bg-orange-500/20";
    case "high":
      return "bg-red-500/20";
  }
}

function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Get phase-appropriate observation text for pre-stable phases
 */
function getPhaseObservation(phase: string, totalEvents: number): string {
  if (phase === "learning") {
    if (totalEvents === 0) {
      return "Begin logging moments. NeuroArc will learn to recognize your patterns over time.";
    }
    return "NeuroArc is quietly observing your early entries. No analysis yet — just watching.";
  }
  if (phase === "partial") {
    return "Patterns are beginning to form. NeuroArc is learning how your behaviors connect.";
  }
  return "NeuroArc is monitoring your patterns.";
}

/**
 * Get what NeuroArc is currently tracking
 */
function getTrackingDescription(phase: string): string {
  if (phase === "learning") {
    return "Currently observing: emotional state, time patterns, and entry frequency.";
  }
  if (phase === "partial") {
    return "Early signals forming. Watching for recurring patterns and timing.";
  }
  return "Actively monitoring for significant pattern changes.";
}

export default function AlertsPage() {
  const { earlyWarnings, patterns, meta } = useNeuroArc();
  
  // Only show warnings in stable phase - no alerts before that
  const isStablePhase = meta.phase === "stable";
  const highConfidenceWarnings = isStablePhase 
    ? earlyWarnings.filter(w => w.confidence >= 0.7)
    : [];
  const hasActiveWarnings = highConfidenceWarnings.length > 0;

  return (
    <AppShell>
      <div className="space-y-6 pb-20">
        {/* Header */}
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/dashboard">
              <ArrowLeft className="h-6 w-6 text-slate-400" />
            </Link>
          </Button>
          <h1 className="font-sans text-xl text-white">Early Warning</h1>
          <Button variant="ghost" size="icon">
            <SlidersHorizontal className="h-5 w-5 text-slate-400" />
          </Button>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-2 rounded-xl bg-slate-900 p-1">
          <button className="rounded-lg bg-slate-800 py-2 text-sm font-medium text-white shadow-sm transition-all">
            Active Alerts
          </button>
          <button className="rounded-lg py-2 text-sm font-medium text-slate-500 hover:text-slate-300">
            Historical Log
          </button>
        </div>

        {/* Main Alert Card */}
        <Card className="relative overflow-hidden rounded-[2.5rem] border border-white/5 bg-slate-900/50 p-6 shadow-2xl sm:p-8">
          <div className="flex items-center justify-between">
            <span className={`flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold ${
              hasActiveWarnings 
                ? "bg-orange-500/20 text-orange-400" 
                : "bg-emerald-500/20 text-emerald-400"
            }`}>
              <span className={`h-2 w-2 rounded-full animate-pulse ${
                hasActiveWarnings ? "bg-orange-400" : "bg-emerald-400"
              }`} />
              {hasActiveWarnings ? `${highConfidenceWarnings.length} Warning${highConfidenceWarnings.length > 1 ? "s" : ""}` : "System Stable"}
            </span>
            <MoreHorizontal className="text-slate-500" />
          </div>

          {/* Stable phase with warnings */}
          {isStablePhase && hasActiveWarnings ? (
            <>
              <h2 className="mt-6 font-sans text-4xl text-white">
                Attention <br />
                <span className="italic text-orange-400">needed</span>
              </h2>

              <div className="mt-4 flex gap-4 text-xs font-medium uppercase tracking-wider text-slate-500">
                <span className="flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-orange-500" /> Active
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="h-3 w-3" /> {meta.totalEvents} events analyzed
                </span>
              </div>

              <div className="mt-8 space-y-3">
                {highConfidenceWarnings.map((warning, index) => (
                  <div key={index} className={`rounded-2xl p-4 ${getSeverityBg(warning.severity)}`}>
                    <div className="flex gap-4">
                      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${getSeverityBg(warning.severity)}`}>
                        <AlertTriangle className={`h-5 w-5 ${getSeverityColor(warning.severity)}`} />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <p className={`font-medium ${getSeverityColor(warning.severity)}`}>
                            {capitalize(warning.type)} Warning
                          </p>
                          <span className="text-xs text-slate-500">
                            {Math.round(warning.confidence * 100)}% confidence
                          </span>
                        </div>
                        <p className="mt-1 text-sm text-slate-300">
                          {warning.explanation}
                        </p>
                        {warning.suggestions.length > 0 && (
                          <p className="mt-2 text-xs text-slate-400">
                            → {warning.suggestions[0]}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : !isStablePhase ? (
            /* Learning and Partial phases - observation mode, no warnings */
            <>
              <h2 className="mt-6 font-sans text-4xl text-white">
                {meta.phase === "learning" ? "Observation" : "Learning"} <br />
                <span className="italic text-emerald-400/70">mode</span>
              </h2>

              <div className="mt-4 flex gap-4 text-xs font-medium uppercase tracking-wider text-slate-500">
                <span className="flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500/50" /> 
                  {meta.phase === "learning" ? "Watching" : "Forming patterns"}
                </span>
                <span className="flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-slate-600" /> {meta.totalEvents} logged
                </span>
              </div>

              <div className="mt-8 rounded-3xl bg-slate-800/50 p-6">
                <div className="flex gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-900/30 text-emerald-400/70">
                    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm leading-relaxed text-slate-300">
                      {getPhaseObservation(meta.phase, meta.totalEvents)}
                    </p>
                    <p className="mt-3 text-xs text-slate-500">
                      {getTrackingDescription(meta.phase)}
                    </p>
                  </div>
                </div>
              </div>
              
              {/* Show observed patterns in partial phase */}
              {meta.phase === "partial" && patterns && patterns.length > 0 && (
                <div className="mt-6 rounded-2xl border border-white/5 bg-slate-800/30 p-4">
                  <p className="text-xs text-slate-500 mb-3">Early observations (not warnings):</p>
                  <div className="flex flex-wrap gap-2">
                    {patterns.slice(0, 3).map((p) => (
                      <span key={p.emotion} className="rounded-full bg-slate-700/50 px-3 py-1 text-xs text-slate-400">
                        {capitalize(p.emotion)} appears {p.frequency}×
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            /* Stable phase, no active warnings */
            <>
              <h2 className="mt-6 font-sans text-4xl text-white">
                No active <br />
                <span className="italic text-slate-500">alerts</span>
              </h2>

              <div className="mt-4 flex gap-4 text-xs font-medium uppercase tracking-wider text-slate-500">
                <span className="flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> All clear
                </span>
                <span className="flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-slate-600" /> {meta.totalEvents} events
                </span>
              </div>

              <div className="mt-8 rounded-3xl bg-slate-800/50 p-6">
                <div className="flex gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-slate-700/50 text-slate-400">
                    <ShieldAlert className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-sm leading-relaxed text-slate-300">
                      Your patterns look stable. If a high-confidence concern is detected, it will appear here.
                    </p>
                    <div className="mt-3 flex items-center gap-2 text-xs font-medium text-slate-500">
                      <Clock className="h-3 w-3" />
                      <span>Continuously monitoring</span>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </Card>

        {/* Activity Feed - Phase aware */}
        <div>
          <div className="mb-4 flex items-center justify-between px-2">
            <h3 className="font-sans text-xl text-white">
              {isStablePhase ? "Pattern Activity" : "What NeuroArc Sees"}
            </h3>
            <span className="flex items-center gap-2 rounded-full bg-slate-800 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" /> 
              {isStablePhase ? "Live Feed" : "Observing"}
            </span>
          </div>

          <div className="relative border-l-2 border-slate-800 ml-4 space-y-6 pl-8 pb-4">
            {/* Only show warning feed in stable phase */}
            {isStablePhase && earlyWarnings.length > 0 ? (
              earlyWarnings.slice(0, 5).map((warning, index) => (
                <div key={index} className="relative">
                  <div className={`absolute -left-[39px] top-1/2 -mt-2 h-4 w-4 rounded-full border-4 border-slate-900 ${
                    warning.confidence >= 0.7 ? getSeverityBg(warning.severity).replace('/20', '/50') : "bg-slate-700"
                  }`} />
                  <Card className="flex items-center justify-between rounded-2xl border border-white/5 bg-slate-900/30 p-4">
                    <div className="flex items-center gap-4">
                      <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                        warning.confidence >= 0.7 ? getSeverityBg(warning.severity) : "bg-slate-800"
                      }`}>
                        <AlertTriangle className={`h-4 w-4 ${
                          warning.confidence >= 0.7 ? getSeverityColor(warning.severity) : "text-slate-500"
                        }`} />
                      </div>
                      <div>
                        <p className={`font-medium ${
                          warning.confidence >= 0.7 ? getSeverityColor(warning.severity) : "text-slate-400"
                        }`}>
                          {capitalize(warning.type)}
                        </p>
                        <p className="text-xs text-slate-600">
                          {Math.round(warning.confidence * 100)}% confidence
                        </p>
                      </div>
                    </div>
                    <span className={`rounded px-2 py-1 text-[10px] font-bold uppercase ${
                      warning.confidence >= 0.7 
                        ? `${getSeverityBg(warning.severity)} ${getSeverityColor(warning.severity)}`
                        : "bg-slate-800 text-slate-600"
                    }`}>
                      {warning.confidence >= 0.7 ? "Alert" : "Watching"}
                    </span>
                  </Card>
                </div>
              ))
            ) : patterns && patterns.length > 0 ? (
              /* Show neutral pattern observations for learning/partial */
              patterns.slice(0, 4).map((pattern, index) => (
                <div key={index} className="relative">
                  <div className="absolute -left-[39px] top-1/2 -mt-2 h-4 w-4 rounded-full border-4 border-slate-900 bg-slate-700" />
                  <Card className="flex items-center justify-between rounded-2xl border border-white/5 bg-slate-900/30 p-4">
                    <div className="flex items-center gap-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-800 text-slate-400">
                        <div className="h-4 w-4 rounded-full border-2 border-slate-500" />
                      </div>
                      <div>
                        <p className="font-medium text-slate-400">
                          {capitalize(pattern.emotion)}
                        </p>
                        <p className="text-xs text-slate-600">
                          {isStablePhase 
                            ? `Logged ${pattern.frequency}×`
                            : `Observed ${pattern.frequency}× so far`
                          }
                        </p>
                      </div>
                    </div>
                    <span className="rounded bg-slate-800 px-2 py-1 text-[10px] font-bold uppercase text-slate-600">
                      {isStablePhase ? "Noted" : "Observing"}
                    </span>
                  </Card>
                </div>
              ))
            ) : (
              <div className="relative">
                <div className="absolute -left-[39px] top-1/2 -mt-2 h-4 w-4 rounded-full border-4 border-slate-900 bg-slate-700" />
                <Card className="flex items-center justify-between rounded-2xl border border-white/5 bg-slate-900/30 p-4">
                  <div className="flex items-center gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-800 text-slate-500">
                      <div className="h-4 w-4 rounded-full border-2 border-slate-600" />
                    </div>
                    <div>
                      <p className="font-medium text-slate-400">
                        {meta.phase === "learning" ? "Listening..." : "Observing..."}
                      </p>
                      <p className="text-xs text-slate-600">
                        {meta.phase === "learning" 
                          ? "Log moments to begin observation" 
                          : "Patterns will appear here"
                        }
                      </p>
                    </div>
                  </div>
                  <span className="rounded bg-slate-800 px-2 py-1 text-[10px] font-bold uppercase text-slate-600">
                    Ready
                  </span>
                </Card>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}

