import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold ring-offset-ink-950 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-40",
  {
    variants: {
      variant: {
        default: "bg-ink-700 text-white hover:bg-ink-600 border border-ink-600",
        gold: "bg-gradient-to-b from-gold-400 to-gold-600 text-ink-950 shadow-neon-gold hover:brightness-110 active:brightness-95",
        cyan: "bg-gradient-to-b from-cyan-400 to-cyan-600 text-ink-950 shadow-neon-cyan hover:brightness-110 active:brightness-95",
        crimson: "bg-gradient-to-b from-crimson-400 to-crimson-600 text-white shadow-neon-crimson hover:brightness-110 active:brightness-95",
        ghost: "bg-transparent text-white/80 hover:bg-white/10",
        outline: "border border-white/20 bg-transparent text-white hover:bg-white/10",
      },
      size: {
        default: "h-11 px-5",
        sm: "h-9 px-3 text-xs",
        lg: "h-14 px-8 text-base",
        icon: "h-10 w-10",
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
