import { Database, Fingerprint, MessageCircleQuestion, Radar, RefreshCw, Route } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

import { cn } from "@/lib/utils";

export const STEPS = [
  { icon: Database, title: "Collect", short: "You log four everyday signals.", body: "Sleep, daily steps, hydration and resting heart rate. A quick daily entry is enough, and Demo Mode can fill in a sample history so you can see everything working first." },
  { icon: Fingerprint, title: "Learn your baseline", short: "28 days become your normal.", body: "The 28 days before the most recent week become your personal baseline: your usual value for each signal and how much it normally varies. No population averages are used." },
  { icon: Radar, title: "Detect change", short: "The last 7 days are compared with it.", body: "Each signal is measured against your own range and the signals are read together. One odd night is normal variation; several signals moving at once is a pattern." },
  { icon: MessageCircleQuestion, title: "Explain", short: "A plain Why? for every status.", body: "You see what changed, by how much, which signals contributed most, and an honest note on what the measurements cannot tell anyone." },
  { icon: Route, title: "Suggest next steps", short: "Now, Today, Monitor, Seek help.", body: "Safe, practical suggestions tied to the signals that moved, and clear wording on when to talk to a healthcare professional or a trusted adult. Never a diagnosis." },
  { icon: RefreshCw, title: "Recheck", short: "Every new day updates the picture.", body: "The timeline shows the pattern forming and, just as importantly, returning toward your baseline." },
] as const;

/** The six-step loop. Hover or tap a step to read it. */
export function Pipeline() {
  const [index, setIndex] = useState(1);
  const active = STEPS[index] ?? STEPS[0];

  return (
    <div className="grid gap-5 lg:grid-cols-[1.1fr_1fr] lg:items-stretch">
      <ol className="grid gap-2 sm:grid-cols-2">
        {STEPS.map((step, i) => {
          const Icon = step.icon;
          const on = i === index;
          return (
            <li key={step.title}>
              <button
                type="button"
                aria-pressed={on}
                onClick={() => setIndex(i)}
                onMouseEnter={() => setIndex(i)}
                className={cn(
                  "relative flex h-full w-full items-start gap-3.5 rounded-3xl p-4 text-left outline-hidden transition-colors focus-visible:ring-2 focus-visible:ring-ring",
                  on ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {on ? (
                  <motion.span layoutId="pipeline-active" className="glass-panel absolute inset-0 rounded-3xl!" transition={{ type: "spring", stiffness: 320, damping: 30 }} />
                ) : null}
                <span className={cn("relative grid size-10 shrink-0 place-items-center rounded-2xl transition-colors", on ? "bg-brand-soft text-brand" : "bg-accent")}>
                  <Icon className="size-5" aria-hidden />
                </span>
                <span className="relative min-w-0">
                  <span className="block text-[11px] font-semibold tabular-nums tracking-widest text-muted-foreground">0{i + 1}</span>
                  <span className="block font-display text-base font-medium">{step.title}</span>
                  <span className="mt-0.5 block text-sm text-muted-foreground">{step.short}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      <div className="glass-panel relative flex min-h-64 flex-col justify-end overflow-hidden p-7 sm:p-9" aria-live="polite">
        <span aria-hidden className="absolute -right-4 -top-10 font-display text-[11rem] font-semibold leading-none text-foreground/5">
          0{index + 1}
        </span>
        <AnimatePresence mode="wait">
          <motion.div
            key={active.title}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.28 }}
          >
            <h3 className="text-2xl font-medium sm:text-3xl">{active.title}</h3>
            <p className="mt-3 text-base leading-relaxed text-muted-foreground">{active.body}</p>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
