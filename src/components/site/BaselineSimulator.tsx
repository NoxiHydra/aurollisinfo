import { ChevronDown, HelpCircle, RotateCcw } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";

import {
  BASELINE_VALUES,
  DISCLAIMER,
  METRICS,
  METRIC_KEYS,
  SCENARIOS,
  buildActionPlan,
  detectPattern,
  formatMetric,
  type ChangeLevel,
  type MetricKey,
  type PatternStatus,
  type RecentValues,
} from "@/lib/pattern-engine";
import { cn } from "@/lib/utils";

import { AnimatedNumber } from "./AnimatedNumber";

const STATUS_STYLE: Record<PatternStatus, { label: string; text: string; bg: string; soft: string }> = {
  normal: { label: "Normal", text: "text-status-normal", bg: "bg-status-normal", soft: "bg-status-normal-soft" },
  change: { label: "Change", text: "text-status-change", bg: "bg-status-change", soft: "bg-status-change-soft" },
  important: { label: "Important", text: "text-status-important", bg: "bg-status-important", soft: "bg-status-important-soft" },
};

const LEVEL_STYLE: Record<ChangeLevel, { label: string; text: string; bg: string }> = {
  normal: { label: "In your range", text: "text-status-normal", bg: "bg-status-normal" },
  mild: { label: "Mild change", text: "text-status-change", bg: "bg-status-change" },
  significant: { label: "Significant", text: "text-status-important", bg: "bg-status-important" },
};

const PRESETS: { id: PatternStatus; label: string }[] = [
  { id: "normal", label: "A usual week" },
  { id: "change", label: "A rough few days" },
  { id: "important", label: "A change that lasts" },
];

const PLAN_TABS = [
  { id: "now", label: "Now" },
  { id: "today", label: "Today" },
  { id: "monitor", label: "Monitor" },
  { id: "seekHelp", label: "When to seek help" },
] as const;

type PlanTab = (typeof PLAN_TABS)[number]["id"];

function MetricSlider({
  metricKey,
  value,
  level,
  onChange,
}: {
  metricKey: MetricKey;
  value: number;
  level: ChangeLevel;
  onChange: (value: number) => void;
}) {
  const meta = METRICS[metricKey];
  const span = meta.max - meta.min;
  const pos = (n: number) => `${((n - meta.min) / span) * 100}%`;
  const pct = ((value - meta.baseline) / meta.baseline) * 100;
  const style = LEVEL_STYLE[level];

  return (
    <div className="glass-tile p-4">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={`sim-${metricKey}`} className="text-sm font-medium">
          {meta.label}
        </label>
        <span className={cn("text-xs font-semibold", style.text)}>{style.label}</span>
      </div>
      <div className="mt-1 flex items-baseline justify-between gap-3">
        <p className="font-display text-2xl font-medium tabular-nums">
          <AnimatedNumber value={value} decimals={meta.decimals} />
          <span className="ml-1.5 text-sm text-muted-foreground">{meta.unit}</span>
        </p>
        <p className={cn("text-sm font-medium tabular-nums", Math.abs(pct) < 2 ? "text-muted-foreground" : style.text)}>
          {pct > 0 ? "+" : ""}
          {pct.toFixed(Math.abs(pct) < 10 ? 1 : 0)}%
        </p>
      </div>
      <div className="relative mt-3 h-7">
        <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-accent" />
        <div
          aria-hidden
          className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-status-normal/50"
          style={{ left: pos(meta.baseline - meta.spread), width: `${((meta.spread * 2) / span) * 100}%` }}
        />
        <div
          aria-hidden
          className="absolute top-1/2 h-4 w-px -translate-y-1/2 bg-foreground/70"
          style={{ left: pos(meta.baseline) }}
        />
        <input
          id={`sim-${metricKey}`}
          type="range"
          min={meta.min}
          max={meta.max}
          step={meta.step}
          value={value}
          onChange={(event) => onChange(Number(event.target.value))}
          aria-valuetext={formatMetric(metricKey, value)}
          className="slider-thumb absolute inset-0 w-full cursor-pointer appearance-none bg-transparent outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
        />
      </div>
      <p className="mt-1 text-xs text-muted-foreground">
        Your usual: {formatMetric(metricKey, meta.baseline)} · green band is your own typical range
      </p>
    </div>
  );
}

/**
 * Interactive version of the Aurollis home screen: move last week's averages
 * and the same rules the app uses decide the status, the reasons and the plan.
 */
export function BaselineSimulator() {
  const [recent, setRecent] = useState<RecentValues>(SCENARIOS.change.recent);
  const [days, setDays] = useState(SCENARIOS.change.durationDays);
  const [whyOpen, setWhyOpen] = useState(false);
  const [tab, setTab] = useState<PlanTab>("now");

  const pattern = useMemo(() => detectPattern(recent, days), [recent, days]);
  const plan = useMemo(() => buildActionPlan(pattern), [pattern]);
  const status = STATUS_STYLE[pattern.status];
  const levels = Object.fromEntries(pattern.changes.map((c) => [c.key, c.level])) as Record<MetricKey, ChangeLevel>;

  function applyPreset(id: PatternStatus) {
    setRecent(SCENARIOS[id].recent);
    setDays(SCENARIOS[id].durationDays);
  }

  return (
    <div id="simulator" className="grid scroll-mt-28 gap-5 lg:grid-cols-[1fr_1.05fr]">
      <div className="glass-panel p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="eyebrow">Your last 7 days</p>
          <button
            type="button"
            onClick={() => {
              setRecent(BASELINE_VALUES);
              setDays(0);
            }}
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <RotateCcw className="size-3.5" aria-hidden /> Back to baseline
          </button>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset.id)}
              className="glass-chip px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              {preset.label}
            </button>
          ))}
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {METRIC_KEYS.map((key) => (
            <MetricSlider
              key={key}
              metricKey={key}
              value={recent[key]}
              level={levels[key]}
              onChange={(value) => setRecent((prev) => ({ ...prev, [key]: value }))}
            />
          ))}
        </div>
        <div className="glass-tile mt-3 p-4">
          <p className="text-sm font-medium">How many days has it looked like this?</p>
          <div role="radiogroup" aria-label="Days the change has lasted" className="mt-3 flex gap-1.5">
            {[0, 1, 2, 3, 4, 5, 6, 7].map((n) => (
              <button
                key={n}
                type="button"
                role="radio"
                aria-checked={days === n}
                aria-label={`${n} days`}
                onClick={() => setDays(n)}
                className={cn(
                  "h-10 flex-1 rounded-xl text-sm font-semibold tabular-nums transition-colors",
                  days === n ? "bg-primary text-primary-foreground" : "bg-accent text-muted-foreground hover:text-foreground",
                )}
              >
                {n}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="glass-panel flex flex-col p-5 sm:p-7" aria-live="polite">
        <div className="flex items-start gap-4">
          <span className="relative mt-1 grid size-12 shrink-0 place-items-center">
            <span className={cn("absolute inset-0 animate-[pulse-ring_2.4s_ease-out_infinite] rounded-full", status.bg)} />
            <span className={cn("relative size-5 rounded-full transition-colors duration-500", status.bg)} />
          </span>
          <div className="min-w-0">
            <p data-testid="sim-status" className={cn("text-xs font-bold uppercase tracking-[0.2em] transition-colors", status.text)}>
              {status.label}
            </p>
            <AnimatePresence mode="wait">
              <motion.h3
                key={pattern.status}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
                className="mt-1.5 text-xl font-medium leading-snug sm:text-2xl"
              >
                {pattern.headline}
              </motion.h3>
            </AnimatePresence>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{pattern.summary}</p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4">
          <div>
            <p className="eyebrow">Pattern strength</p>
            <div className="mt-2.5 flex h-7 items-end gap-[3px]" aria-hidden>
              {Array.from({ length: 30 }, (_, i) => {
                const on = (i / 30) * 100 < pattern.strength;
                return (
                  <span
                    key={i}
                    className={cn("w-full rounded-full transition-all duration-300", on ? status.bg : "bg-accent")}
                    style={{ height: on ? "100%" : "45%", transitionDelay: `${i * 8}ms` }}
                  />
                );
              })}
            </div>
          </div>
          <p className="text-right font-display text-3xl font-medium tabular-nums">
            <AnimatedNumber value={pattern.strength} />
            <span className="ml-1 text-sm text-muted-foreground">/100 · {pattern.strengthLabel}</span>
          </p>
        </div>

        <button
          type="button"
          aria-expanded={whyOpen}
          onClick={() => setWhyOpen((v) => !v)}
          className={cn("mt-6 flex w-full items-center justify-between rounded-2xl px-4 py-3 text-left text-sm font-semibold transition-colors", status.soft)}
        >
          <span className="inline-flex items-center gap-2">
            <HelpCircle className="size-4" aria-hidden /> Why?
          </span>
          <ChevronDown className={cn("size-4 transition-transform", whyOpen && "rotate-180")} aria-hidden />
        </button>
        <AnimatePresence initial={false}>
          {whyOpen ? (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <div className="space-y-4 pt-4">
                <div>
                  <p className="eyebrow">What changed · what contributed most</p>
                  <ul className="mt-3 space-y-2.5">
                    {pattern.changes.map((change) => (
                      <li key={change.key} className="text-sm">
                        <div className="flex justify-between gap-3">
                          <span>
                            {change.label}{" "}
                            <span className="text-muted-foreground">
                              {formatMetric(change.key, change.baseline)} → {formatMetric(change.key, change.recent)}
                            </span>
                          </span>
                          <span className="tabular-nums text-muted-foreground">{Math.round(change.contribution * 100)}%</span>
                        </div>
                        <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-accent">
                          <motion.div
                            className={cn("h-full rounded-full", LEVEL_STYLE[change.level].bg)}
                            animate={{ width: `${change.contribution * 100}%` }}
                            transition={{ type: "spring", stiffness: 120, damping: 20 }}
                          />
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="glass-tile p-4">
                  <p className="eyebrow">What we don&apos;t know</p>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    These measurements alone cannot tell us the cause. {DISCLAIMER}
                  </p>
                </div>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>

        <div className="mt-6">
          <div role="tablist" aria-label="Action plan" className="flex flex-wrap gap-1.5">
            {PLAN_TABS.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={tab === item.id}
                onClick={() => setTab(item.id)}
                className={cn(
                  "relative rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors",
                  tab === item.id ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {tab === item.id ? (
                  <motion.span layoutId="plan-pill" className="absolute inset-0 rounded-full bg-primary" transition={{ type: "spring", stiffness: 400, damping: 32 }} />
                ) : null}
                <span className="relative">{item.label}</span>
              </button>
            ))}
          </div>
          <AnimatePresence mode="wait">
            <motion.ul
              key={`${tab}-${pattern.status}-${pattern.drivers.map((d) => d.key).join()}`}
              role="tabpanel"
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.2 }}
              className="mt-4 min-h-24 space-y-2.5"
            >
              {plan[tab].map((line) => (
                <li key={line} className="flex gap-3 text-sm leading-relaxed text-muted-foreground">
                  <span className={cn("mt-2 size-1.5 shrink-0 rounded-full", status.bg)} />
                  {line}
                </li>
              ))}
            </motion.ul>
          </AnimatePresence>
        </div>

        <p className="mt-auto pt-5 text-xs text-muted-foreground">
          Example numbers for an imaginary person. The rules are the ones the app uses.
        </p>
      </div>
    </div>
  );
}
