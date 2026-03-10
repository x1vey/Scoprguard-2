import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-medium ring-offset-background transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/80 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "border border-primary/60 bg-[linear-gradient(180deg,hsl(var(--accent))/0.98,hsl(var(--primary))/0.96)] text-primary-foreground shadow-[0_14px_28px_rgba(0,0,0,0.36),inset_0_1px_0_rgba(255,255,255,0.28)] hover:brightness-105 hover:shadow-[0_18px_34px_rgba(0,0,0,0.42),inset_0_1px_0_rgba(255,255,255,0.35)]",
        destructive:
          "border border-red-200/25 bg-[linear-gradient(180deg,rgba(255,148,148,0.3),rgba(238,82,82,0.26)_20%,rgba(133,31,31,0.65))] text-white shadow-[0_14px_30px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.28)] hover:brightness-110",
        outline:
          "border border-white/25 bg-white/[0.05] text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.15)] backdrop-blur-xl hover:bg-white/[0.1]",
        secondary:
          "border border-white/12 bg-secondary text-secondary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] backdrop-blur-xl hover:bg-secondary/85",
        dark:
          "border border-white/12 bg-secondary text-secondary-foreground shadow-[0_8px_20px_rgba(0,0,0,0.28),inset_0_1px_0_rgba(255,255,255,0.08)] hover:bg-secondary/85",
        ghost: "text-foreground hover:bg-white/[0.1]",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-5 py-2",
        sm: "h-9 rounded-lg px-4 text-xs",
        lg: "h-11 rounded-xl px-8 text-base",
        icon: "h-10 w-10 rounded-full",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />;
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
