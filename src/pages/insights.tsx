import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function InsightsPage() {
  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            <p className="text-xs font-medium uppercase tracking-widest text-slate-400">
              Live Psyche
            </p>
          </div>
          <div className="rounded-xl bg-slate-800 p-2 text-slate-400">
            {/* Icon placeholder */}
            <div className="h-5 w-5 border-2 border-slate-600 rounded-lg" />
          </div>
        </div>

        {/* Hero Card */}
        <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-slate-900 to-slate-800 p-8 shadow-2xl">
          <div className="absolute inset-0 bg-[url('/noise.png')] opacity-5" />
          <div className="absolute top-0 right-0 -mr-16 -mt-16 h-64 w-64 rounded-full bg-emerald-500/10 blur-3xl" />
          
          <div className="relative">
            <h1 className="text-4xl font-sans text-white">
              Cognitive <br />
              <span className="italic text-emerald-400">Load</span>
            </h1>
            <p className="mt-2 text-sm font-medium text-slate-400">
              Moderate Intensity
            </p>
            
            <div className="mt-8 rounded-2xl border border-white/5 bg-white/5 p-6 backdrop-blur-md">
              <p className="text-lg leading-relaxed text-slate-200">
                <span className="text-emerald-400">"</span> Neural pulse analysis indicates a slight elevation in stress markers. Your focus is sharp, but endurance is waning. <span className="text-emerald-400">"</span>
              </p>
            </div>
          </div>
        </div>

        {/* Trigger Detection */}
        <div className="space-y-6">
          <div className="flex items-center justify-between px-2">
             <div className="flex items-center gap-2">
               {/* Infinity icon placeholder */}
               <span className="text-purple-400 text-xl">∞</span>
               <h2 className="text-xl font-sans text-white">Trigger Detection</h2>
             </div>
             <button className="text-xs font-medium uppercase text-slate-500 hover:text-white">History</button>
          </div>
          
          <div className="relative border-l-2 border-slate-800 ml-4 space-y-8 pl-8 py-2">
             {/* Empty State Item */}
             <div className="relative">
                <div className="absolute -left-[39px] top-2 h-4 w-4 rounded-full border-4 border-slate-900 bg-slate-600" />
                <Card className="rounded-3xl border border-white/5 bg-slate-900/50 p-6">
                   <div className="flex justify-between">
                      <h3 className="text-lg font-medium text-slate-300">No triggers detected</h3>
                      <span className="rounded-full bg-slate-800 px-2 py-1 text-[10px] text-slate-500">Now</span>
                   </div>
                   <p className="mt-2 text-sm text-slate-500">
                      NeuroArc is analyzing your logs for correlation patterns.
                   </p>
                </Card>
             </div>
          </div>
        </div>

        {/* Behavior >> Outcome */}
        <div className="space-y-6">
           <div className="flex items-center gap-2 px-2">
               <span className="text-emerald-400 text-xl">❖</span>
               <h2 className="text-xl font-sans text-white">Behavior <span className="text-slate-600">&gt;&gt;</span> Outcome</h2>
           </div>
           
           <Card className="rounded-[2rem] border border-white/5 bg-slate-900 p-1">
              <div className="flex items-center gap-4 p-6">
                 <div className="flex-1 rounded-2xl bg-slate-800/50 p-4 text-center">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Input</p>
                    <div className="my-3 flex justify-center text-slate-400">
                       <div className="h-8 w-8 rounded-full border-2 border-dashed border-slate-600" />
                    </div>
                    <p className="font-sans text-slate-400">Event</p>
                 </div>
                 
                 <div className="text-slate-700">▶</div>
                 
                 <div className="flex-1 rounded-2xl bg-slate-800/50 p-4 text-center">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Effect</p>
                    <div className="my-3 flex justify-center text-slate-400">
                       <div className="h-8 w-8 rounded-full border-2 border-dashed border-slate-600" />
                    </div>
                    <p className="font-sans text-slate-400">Result</p>
                 </div>
              </div>
              
              <div className="mx-2 mb-2 rounded-3xl bg-slate-800/50 p-6 text-center">
                 <p className="text-xs font-bold uppercase tracking-widest text-slate-500">Pattern Recognition</p>
                 <p className="mt-2 text-sm text-slate-400">
                    Not enough data to map cause-and-effect yet.
                 </p>
              </div>
           </Card>
        </div>

        {/* Micro-Coaching */}
        <div className="pb-8">
           <div className="mb-6 flex items-center gap-2 px-2">
               <span className="text-purple-300 text-xl">♦</span>
               <h2 className="text-xl font-sans text-white">Micro-Coaching</h2>
           </div>
           
           <Card className="relative overflow-hidden rounded-[2.5rem] border-0 bg-slate-800 shadow-2xl">
              <div className="absolute inset-0 bg-gradient-to-b from-purple-900/40 to-slate-900" />
              <div className="relative p-8 text-center">
                 <div className="inline-flex items-center gap-2 rounded-full bg-purple-500/20 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-purple-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-purple-400" /> Wisdom Protocol
                 </div>
                 
                 <h3 className="mt-6 font-sans text-3xl italic text-white">Break the loop</h3>
                 
                 <p className="mx-auto mt-4 max-w-xs text-sm leading-relaxed text-slate-300">
                    The mind seeks closure. Let us reset your baseline with a guided box breathing session to lower cortisol levels.
                 </p>
                 
                 <div className="mt-8 flex gap-3">
                    <Button className="h-12 flex-1 rounded-xl bg-white text-slate-900 hover:bg-slate-200">
                       ▶ Begin Session
                    </Button>
                    <Button size="icon" variant="ghost" className="h-12 w-12 rounded-xl bg-slate-700/50 text-white hover:bg-slate-700">
                       <span className="sr-only">Save</span>
                       Expected
                    </Button>
                 </div>
              </div>
           </Card>
        </div>
      </div>
    </AppShell>
  );
}

