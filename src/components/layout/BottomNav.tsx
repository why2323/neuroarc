import Link from "next/link";
import { useRouter } from "next/router";
import { cn } from "@/lib/utils";
import { NAV_ITEMS } from "@/components/layout/Sidebar";

export function BottomNav() {
  const router = useRouter();

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 flex h-16 items-center justify-around border-t border-white/10 bg-slate-950/90 backdrop-blur-xl px-2 pb-2 pt-2 lg:hidden shadow-lg shadow-black/30 gpu-accelerate">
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
              "flex flex-col items-center justify-center gap-0.5 flex-1 min-w-0 transition-colors duration-150 gpu-accelerate",
              isActive ? "text-purple-400" : "text-slate-500"
            )}
          >
            <div
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-xl transition-colors duration-150",
                isActive 
                  ? "bg-gradient-to-br from-purple-500/20 via-cyan-500/10 to-indigo-500/20 border border-purple-500/30 shadow-md shadow-purple-500/15" 
                  : "bg-transparent hover:bg-white/5"
              )}
            >
              <item.icon className={cn(
                "h-4 w-4 transition-transform duration-150",
                isActive ? "scale-110" : ""
              )} />
            </div>
            <span className="text-[9px] font-medium uppercase tracking-wide truncate w-full text-center px-0.5">
              {item.label.length > 10 ? item.label.split(' ')[0] : item.label}
            </span>
          </Link>
        );
      })}
    </div>
  );
}
