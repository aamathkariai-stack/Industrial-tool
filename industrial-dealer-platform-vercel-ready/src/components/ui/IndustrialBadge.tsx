import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type BadgeTone = "cyan" | "blue" | "emerald" | "amber" | "slate";

const TONE_MAP: Record<BadgeTone, string> = {
  cyan: "border-cyan-500/35 bg-cyan-500/10 text-cyan-300",
  blue: "border-blue-500/35 bg-blue-500/10 text-blue-300",
  emerald: "border-emerald-500/35 bg-emerald-500/10 text-emerald-300",
  amber: "border-amber-500/35 bg-amber-500/10 text-amber-300",
  slate: "border-slate-600/50 bg-slate-800/70 text-slate-300",
};

interface IndustrialBadgeProps {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
}

export function IndustrialBadge({
  children,
  tone = "cyan",
  className,
}: IndustrialBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded border px-2.5 py-0.5 text-[11px] font-semibold tracking-wider uppercase",
        TONE_MAP[tone],
        className
      )}
    >
      {children}
    </span>
  );
}
