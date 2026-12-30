import { motion } from "motion/react";
import { useState } from "react";

import { cn } from "@/lib/utils";

type Level = "normal" | "mild" | "significant" | "recovering";

const DAYS: { day: string; label: string; level: Level; detail: string; bars: [number, number, number, number] }[] = [
  { day: "Mon", label: "Normal", level: "normal", detail: "Every signal sits inside the usual range.", bars: [2, -1, 1, 0] },
  { day: "Tue", label: "Normal", level: "normal", detail: "Still consistent with the personal baseline.", bars: [-3, 2, -2, 1] },
  { day: "Wed", label: "Sleep decreased", level: "mild", detail: "Sleep dropped below the usual range for the first time this week.", bars: [-18, -4, -3, 2] },
  { day: "Thu", label: "Activity decreased", level: "mild", detail: "Steps followed sleep downward. Two signals are now outside the range.", bars: [-24, -28, -8, 4] },
  { day: "Fri", label: "Unusual pattern detected", level: "significant", detail: "Sleep, activity and hydration are down together while resting heart rate is up.", bars: [-31, -46, -22, 10] },
  { day: "Sat", label: "Returning toward baseline", level: "recovering", detail: "The signals are moving back toward the usual range.", bars: [-14, -20, -9, 5] },
  { day: "Sun", label: "Normal", level: "normal", detail: "Back inside the personal range.", bars: [-2, -3, 1, 1] },
];

const SIGNALS = ["Sleep", "Activity", "Hydration", "Resting HR"] as const;

const DOT: Record<Level, string> = {
  normal: "bg-status-normal",
  mild: "bg-status-change",
  significant: "bg-status-important",
  recovering: "bg-brand",
};

const TEXT: Record<Level, string> = {
  normal: "text-status-normal",
  mild: "text-status-change",
  significant: "text-status-important",
  recovering: "text-brand",
};

/** A sample week: pick a day to see how far each signal sat from the personal baseline. */
export function TimelineDemo() {
  const [index, setIndex] = useState(4);
  const active = DAYS[index] ?? DAYS[0]!;

  return (
    <div className="glass-panel p-5 sm:p-8">
      <div role="tablist" aria-label="Sample week" className="relative grid grid-cols-7 gap-1 sm:gap-2">
        <div aria-hidden className="absolute inset-x-[7%] top-[1.35rem] h-px bg-border" />
        {DAYS.map((item, i) => (
          <button
            key={item.day}
            type="button"
            role="tab"
            aria-selected={i === index}
            aria-label={`${item.day}: ${item.label}`}
            onClick={() => setIndex(i)}
            onMouseEnter={() => setIndex(i)}
            className="group relative flex flex-col items-center gap-3 rounded-2xl py-2 outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
          >
            {i === index ? (
              <motion.span layoutId="timeline-active" className="absolute inset-0 rounded-2xl bg-accent" transition={{ type: "spring", stiffness: 380, damping: 32 }} />
            ) : null}
            <span className={cn("relative size-3.5 rounded-full ring-4 ring-background transition-transform group-hover:scale-125", DOT[item.level])} />
            <span className={cn("relative text-xs font-semibold uppercase tracking-widest", i === index ? "text-foreground" : "text-muted-foreground")}>
              {item.day}
            </span>
          </button>
        ))}
      </div>

      <div className="mt-7 grid gap-6 md:grid-cols-[1fr_1.1fr] md:items-center">
        <div aria-live="polite">
          <p className={cn("text-xs font-bold uppercase tracking-[0.2em]", TEXT[active.level])}>{active.day}</p>
          <h3 className="mt-2 text-2xl font-medium">{active.label}</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{active.detail}</p>
        </div>
        <div className="space-y-3">
          {SIGNALS.map((signal, i) => {
            const value = active.bars[i] ?? 0;
            const adverse = i === 3 ? value > 6 : value < -10;
            return (
              <div key={signal} className="grid grid-cols-[5.5rem_minmax(0,1fr)_3rem] items-center gap-3 text-sm">
                <span className="text-muted-foreground">{signal}</span>
                <div className="relative h-2 rounded-full bg-accent">
                  <span aria-hidden className="absolute left-1/2 top-1/2 h-4 w-px -translate-y-1/2 bg-foreground/50" />
                  <motion.span
                    className={cn("absolute top-0 h-full rounded-full", adverse ? "bg-status-important" : "bg-status-normal")}
                    animate={{
                      left: value < 0 ? `${50 + value}%` : "50%",
                      width: `${Math.abs(value)}%`,
                    }}
                    transition={{ type: "spring", stiffness: 140, damping: 20 }}
                  />
                </div>
                <span className="text-right tabular-nums">
                  {value > 0 ? "+" : ""}
                  {value}%
                </span>
              </div>
            );
          })}
          <p className="pt-1 text-xs text-muted-foreground">Centre line is the personal baseline. Sample week, not real data.</p>
        </div>
      </div>
    </div>
  );
}
