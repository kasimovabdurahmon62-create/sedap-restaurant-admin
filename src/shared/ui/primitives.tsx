"use client";

import * as React from "react";
import { cn } from "@/shared/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", ...props }, ref) => {
    const variants: Record<NonNullable<ButtonProps["variant"]>, string> = {
      primary:
        "bg-gradient-to-r from-[#00B074] via-[#00A86F] to-[#009462] text-white shadow-[0_8px_22px_-4px_rgba(0,176,116,0.55)] hover:shadow-[0_14px_30px_-4px_rgba(0,176,116,0.75)] hover:-translate-y-0.5 hover:brightness-105 disabled:opacity-50",
      secondary:
        "bg-[#E7F7F1] text-[#008C5C] hover:bg-[#D4F1E6] hover:-translate-y-0.5 hover:shadow-sm dark:bg-emerald-950/70 dark:text-emerald-300 dark:hover:bg-emerald-900/70",
      outline:
        "border border-slate-200/90 bg-white/85 text-slate-700 backdrop-blur-sm hover:border-[#00B074]/60 hover:bg-white hover:-translate-y-0.5 hover:shadow-sm dark:border-slate-700 dark:bg-slate-900/85 dark:text-slate-200 dark:hover:bg-slate-800",
      ghost:
        "text-slate-600 hover:bg-slate-100/80 dark:text-slate-300 dark:hover:bg-slate-800/80",
      danger:
        "bg-gradient-to-r from-rose-600 to-rose-500 text-white shadow-[0_8px_20px_-4px_rgba(225,29,72,0.45)] hover:-translate-y-0.5 hover:brightness-105 disabled:opacity-50",
    };

    const sizes: Record<NonNullable<ButtonProps["size"]>, string> = {
      sm: "h-8 px-3 text-xs rounded-lg",
      md: "h-10 px-4 text-sm rounded-xl",
      lg: "h-11 px-5 text-base rounded-xl",
    };

    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center gap-2 font-medium transition-all duration-200 ease-out active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00B074] disabled:pointer-events-none",
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export function Card({
  className,
  onMouseMove,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
    onMouseMove?.(e);
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      className={cn(
        "spotlight-card relative overflow-hidden rounded-2xl border border-white/75 bg-white/80 shadow-card backdrop-blur-md transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-[#00B074]/45 hover:shadow-card-hover dark:border-slate-800/90 dark:bg-slate-900/75 dark:hover:border-emerald-500/45",
        className
      )}
      {...props}
    />
  );
}

export function CardHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("relative z-10 flex flex-col space-y-1 p-5 pb-3", className)} {...props} />;
}

export function CardTitle({ className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={cn("text-base font-semibold tracking-tight text-slate-900 dark:text-slate-100", className)}
      {...props}
    />
  );
}

export function CardContent({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("relative z-10 p-5 pt-2", className)} {...props} />;
}

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: "neutral" | "success" | "warning" | "danger" | "info";
  pulse?: boolean;
}

export function Badge({ className, tone = "neutral", pulse = false, children, ...props }: BadgeProps) {
  const tones: Record<NonNullable<BadgeProps["tone"]>, string> = {
    neutral: "bg-slate-100 text-slate-700 ring-1 ring-slate-200/70 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700",
    success: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70 dark:bg-emerald-950/70 dark:text-emerald-300 dark:ring-emerald-800/60",
    warning: "bg-amber-50 text-amber-700 ring-1 ring-amber-200/70 dark:bg-amber-950/70 dark:text-amber-300 dark:ring-amber-800/60",
    danger: "bg-rose-50 text-rose-700 ring-1 ring-rose-200/70 dark:bg-rose-950/70 dark:text-rose-300 dark:ring-rose-800/60",
    info: "bg-sky-50 text-sky-700 ring-1 ring-sky-200/70 dark:bg-sky-950/70 dark:text-sky-300 dark:ring-sky-800/60",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium",
        tones[tone],
        className
      )}
      {...props}
    >
      {pulse && (
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-current opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-current" />
        </span>
      )}
      {children}
    </span>
  );
}

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      "h-10 w-full rounded-xl border border-slate-200 bg-white/90 px-3 text-sm text-slate-900 placeholder:text-slate-400 transition-all duration-200 focus:border-[#00B074] focus:outline-none focus:ring-2 focus:ring-[#00B074]/25 dark:border-slate-700 dark:bg-slate-950/90 dark:text-slate-100",
      className
    )}
    {...props}
  />
));
Input.displayName = "Input";

export const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className, ...props }, ref) => (
  <select
    ref={ref}
    className={cn(
      "h-10 w-full rounded-xl border border-slate-200 bg-white/90 px-3 text-sm text-slate-900 transition-all duration-200 focus:border-[#00B074] focus:outline-none focus:ring-2 focus:ring-[#00B074]/25 dark:border-slate-700 dark:bg-slate-950/90 dark:text-slate-100",
      className
    )}
    {...props}
  />
));
Select.displayName = "Select";

export function Label({ className, ...props }: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label
      className={cn("text-xs font-medium text-slate-600 dark:text-slate-300", className)}
      {...props}
    />
  );
}
