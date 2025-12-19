import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "relative inline-flex items-center justify-center whitespace-nowrap rounded-2xl text-sm font-semibold transition-transform duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500/50 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden group gpu-accelerate",
  {
    variants: {
      variant: {
        default:
          "bg-gradient-to-r from-purple-600 via-cyan-600 to-indigo-600 text-white shadow-lg shadow-purple-500/25 hover:shadow-xl hover:shadow-purple-500/35 hover:scale-105 active:scale-95 hover:from-purple-500 hover:via-cyan-500 hover:to-indigo-500",
        secondary:
          "bg-slate-800/80 text-white border border-white/10 hover:bg-slate-800 hover:border-purple-500/50 hover:scale-105 active:scale-95 shadow-lg shadow-black/20",
        outline:
          "border-2 border-white/20 bg-transparent text-white hover:bg-white/5 hover:border-purple-500/50 hover:scale-105 active:scale-95 backdrop-blur-sm",
        ghost: 
          "bg-transparent text-white hover:bg-white/5 hover:scale-105 active:scale-95",
        subtle:
          "bg-slate-900/50 text-slate-300 border border-white/5 hover:bg-slate-800/80 hover:text-white hover:border-purple-500/30 hover:scale-105 active:scale-95",
        destructive:
          "bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-lg shadow-red-500/30 hover:shadow-xl hover:shadow-red-500/40 hover:scale-105 active:scale-95",
      },
      size: {
        default: "h-11 px-6",
        sm: "h-9 px-4 text-xs",
        lg: "h-14 px-8 text-base",
        icon: "h-11 w-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };

