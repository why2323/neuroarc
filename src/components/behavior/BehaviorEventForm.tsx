import { useMemo, useState } from "react";
import { Brain, CheckCircle2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  type BehaviorEventType,
  type BehaviorValence,
} from "@/lib/types/behavior";
import { addEvent } from "@/lib/storage/eventStore";
import { cn } from "@/lib/utils";

const EVENT_OPTIONS: { value: BehaviorEventType; label: string }[] = [
  { value: "procrastination", label: "I procrastinated" },
  { value: "overspending", label: "I overspent" },
  { value: "avoidance", label: "I avoided a task" },
  { value: "discipline_break", label: "I broke discipline" },
  { value: "motivation_spike", label: "I felt very motivated" },
  { value: "binge", label: "I binged something" },
  { value: "deep_work", label: "I completed deep work" },
  { value: "custom", label: "Custom event" },
];

const VALENCE_OPTIONS: { value: BehaviorValence; label: string }[] = [
  { value: "positive", label: "Felt good / Positive" },
  { value: "neutral", label: "Just noting it / Neutral" },
  { value: "negative", label: "Felt off / Negative" },
];

interface BehaviorEventFormProps {
  /** Callback fired after successful event save */
  onSuccess?: () => void;
}

export function BehaviorEventForm({ onSuccess }: BehaviorEventFormProps) {
  const [eventType, setEventType] =
    useState<BehaviorEventType>("procrastination");
  const [valence, setValence] = useState<BehaviorValence>("negative");
  const [notes, setNotes] = useState("");
  const [customLabel, setCustomLabel] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "success">("idle");

  const selectedEventLabel = useMemo(
    () => EVENT_OPTIONS.find((option) => option.value === eventType)?.label,
    [eventType]
  );

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("saving");

    try {
      // Map valence to selected feelings for the storage schema
      const selectedFeelings: string[] = [];
      if (eventType === "motivation_spike" || eventType === "deep_work") {
        selectedFeelings.push("motivated");
      } else if (eventType === "procrastination" || eventType === "avoidance") {
        selectedFeelings.push("avoidant");
      } else if (eventType === "overspending" || eventType === "binge") {
        selectedFeelings.push("impulsive");
      } else if (eventType === "discipline_break") {
        selectedFeelings.push("stressed");
      }

      await addEvent({
        id: crypto.randomUUID(),
        eventType: eventType === "custom" ? customLabel : eventType,
        valence,
        selectedFeelings,
        optionalText: notes || undefined,
      });

      setStatus("success");
      // Reset form
      setNotes("");
      setCustomLabel("");
      
      // Notify parent to refresh data
      onSuccess?.();
      
      setTimeout(() => setStatus("idle"), 3000);
    } catch (error) {
      console.error("[BehaviorEventForm] Failed to save event:", error);
      setStatus("idle");
    }
  }

  return (
    <Card className="rounded-3xl border border-border/60 bg-card/80 shadow-2xl shadow-black/20">
      <CardHeader className="relative overflow-hidden pb-8 pt-10 text-center">
        <div className="absolute inset-0 bg-gradient-to-b from-blue-500/5 to-transparent" />
        <div className="relative z-10 flex flex-col items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg shadow-purple-500/20">
            <Brain className="h-8 w-8 text-white" />
          </div>
          <div>
            <p className="font-sans text-2xl tracking-wide text-foreground">
              NEUROARC SYSTEM
            </p>
            <p className="mt-2 max-w-xs text-sm text-muted-foreground">
              Analyzing unique psychological patterns to understand behavioral causality.
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="px-6 pb-8">
        <form className="space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <Label htmlFor="eventType" className="ml-1 text-xs uppercase tracking-wider text-muted-foreground">
              Behavior Archetype
            </Label>
            <Select
              value={eventType}
              onValueChange={(value) => setEventType(value as BehaviorEventType)}
            >
              <SelectTrigger id="eventType" className="h-14 rounded-2xl border-white/10 bg-slate-900/50 px-4 text-base backdrop-blur-sm transition-all hover:bg-slate-900/70">
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-800">
                    <div className="h-2 w-2 rounded-full bg-slate-400" />
                  </div>
                  <SelectValue placeholder="Select Event Type" />
                </div>
              </SelectTrigger>
              <SelectContent>
                {EVENT_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {eventType === "custom" && (
            <div className="space-y-2">
              <Label htmlFor="customLabel" className="ml-1 text-xs uppercase tracking-wider text-muted-foreground">Custom Label</Label>
              <Input
                id="customLabel"
                placeholder="Describe the event"
                value={customLabel}
                onChange={(event) => setCustomLabel(event.target.value)}
                required
                className="h-14 rounded-2xl border-white/10 bg-slate-900/50 px-4"
              />
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="valence" className="ml-1 text-xs uppercase tracking-wider text-muted-foreground">
              Emotional Valence
            </Label>
            <Select
              value={valence}
              onValueChange={(value) => setValence(value as BehaviorValence)}
            >
              <SelectTrigger id="valence" className="h-14 rounded-2xl border-white/10 bg-slate-900/50 px-4 text-base backdrop-blur-sm transition-all hover:bg-slate-900/70">
                <div className="flex items-center gap-3">
                   <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-800">
                    <div className="h-2 w-2 rounded-full bg-slate-400" />
                  </div>
                  <SelectValue placeholder="Select Impact" />
                </div>
              </SelectTrigger>
              <SelectContent>
                {VALENCE_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes" className="ml-1 text-xs uppercase tracking-wider text-muted-foreground">
              Observations <span className="text-[10px] normal-case opacity-60">(Optional)</span>
            </Label>
            <div className="relative">
              <Textarea
                id="notes"
                placeholder="Describe triggers, environmental context, or internal dialogue..."
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                className="min-h-[140px] resize-none rounded-3xl border-white/10 bg-slate-900/50 p-6 text-base leading-relaxed backdrop-blur-sm transition-all focus:bg-slate-900/80"
              />
              <div className="absolute bottom-4 right-4 text-muted-foreground/40">
                <div className="h-4 w-4" /> {/* Placeholder for edit icon */}
              </div>
            </div>
          </div>

          <Button 
            className="group relative h-16 w-full overflow-hidden rounded-2xl bg-gradient-to-r from-purple-500 to-indigo-600 text-lg font-semibold text-white transition-all hover:scale-[1.02] hover:shadow-xl hover:shadow-purple-500/20" 
            type="submit"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-emerald-400 to-cyan-500 opacity-0 transition-opacity group-hover:opacity-100" />
            <span className="relative z-10 flex items-center justify-center gap-2">
              Log Experience
              <CheckCircle2 className="h-5 w-5 opacity-0 transition-all group-hover:translate-x-1 group-hover:opacity-100" />
            </span>
          </Button>
        </form>

        <div
          className={cn(
            "mt-6 flex items-center justify-center gap-2 text-sm text-emerald-400 transition-opacity",
            status === "success" ? "opacity-100" : "opacity-0"
          )}
        >
          <CheckCircle2 className="h-4 w-4" />
          <p>
            Experience logged.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

