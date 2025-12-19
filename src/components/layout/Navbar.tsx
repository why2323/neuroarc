import Link from "next/link";
import { useRouter } from "next/router";
import { Menu, Sparkles } from "lucide-react";

import { NAV_ITEMS } from "@/components/layout/Sidebar";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";
export function Navbar() {
  const router = useRouter();

  return (
    <header className="sticky top-0 z-50 border-b border-white/5 bg-slate-950/90 backdrop-blur-xl shadow-lg shadow-black/30 gpu-accelerate">
      <div className="flex items-center justify-between gap-3 px-6 py-4">
        <div className="flex items-center gap-4">
          <Sheet>
            <SheetTrigger asChild>
              <Button 
                className="lg:hidden transition-all hover:scale-110 hover:bg-white/10 active:scale-95" 
                size="icon" 
                variant="ghost"
              >
                <Menu className="h-5 w-5 text-white" />
                <span className="sr-only">Open navigation</span>
              </Button>
            </SheetTrigger>
            <SheetContent className="w-80 border-white/10 bg-slate-950/95 backdrop-blur-xl gpu-accelerate">
              <nav className="mt-8 space-y-2">
                {NAV_ITEMS.map((item) => {
                  const isActive =
                    item.href === "/"
                      ? router.pathname === "/"
                      : router.pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`group flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition-colors duration-150 ${
                        isActive
                          ? "bg-gradient-to-r from-purple-500/20 via-cyan-500/10 to-indigo-500/20 text-white shadow-md shadow-purple-500/15 border border-purple-500/30"
                          : "text-slate-400 hover:bg-white/5 hover:text-white"
                      }`}
                    >
                      <item.icon
                        className={`h-5 w-5 transition-colors duration-150 ${
                          isActive 
                            ? "text-purple-400" 
                            : "text-slate-500 group-hover:text-cyan-400"
                        }`}
                      />
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
            </SheetContent>
          </Sheet>
          <div className="relative">
            <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-lg blur opacity-20 group-hover:opacity-30 transition duration-1000 group-hover:duration-200"></div>
            <div className="relative">
              <p className="text-xs uppercase tracking-[0.4em] text-slate-400 font-semibold">
                NeuroArc
              </p>
              <p className="text-lg font-bold bg-gradient-to-r from-white via-purple-200 to-indigo-200 bg-clip-text text-transparent">
                Behavioral Intelligence
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button 
            asChild 
            variant="secondary" 
            className="hidden sm:flex group relative overflow-hidden bg-gradient-to-r from-slate-800 to-slate-900 border border-white/10 hover:border-purple-500/50 transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-purple-500/20"
          >
            <Link href="/dashboard" className="flex items-center gap-2">
              <Sparkles className="mr-2 h-4 w-4 text-purple-400 group-hover:animate-pulse" />
              <span className="relative z-10">Behavioral Graphs</span>
              <div className="absolute inset-0 bg-gradient-to-r from-purple-600/20 to-indigo-600/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            </Link>
          </Button>
          <Button 
            asChild 
            className="hidden md:flex group relative overflow-hidden bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 transition-all duration-300 hover:scale-105 hover:shadow-xl hover:shadow-purple-500/30"
          >
            <Link href="/log" className="relative z-10">
              Log Event
            </Link>
          </Button>
        </div>
      </div>
    </header>
  );
}

