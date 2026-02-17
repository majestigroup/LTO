import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "outline" | "destructive" | "secondary";
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors disabled:pointer-events-none disabled:opacity-50 px-4 py-2",
          variant === "default" && "bg-blue-600 text-white hover:bg-blue-500",
          variant === "outline" && "border border-slate-700 bg-transparent hover:bg-slate-900",
          variant === "secondary" && "bg-slate-800 hover:bg-slate-700",
          variant === "destructive" && "bg-red-600 text-white hover:bg-red-500",
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
