import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { motion, useScroll, useSpring } from "motion/react";
import { useRef, useState } from "react";

import { CtaBand } from "@/components/site/CtaBand";
import { STEPS } from "@/components/site/Pipeline";
import { Reveal, SectionHeading } from "@/components/site/Reveal";
import { ScrollEnter } from "@/components/site/ScrollEnter";
import { SpotlightCard } from "@/components/site/SpotlightCard";
import { TimelineDemo } from "@/components/site/TimelineDemo";
import { levelFor, type ChangeLevel } from "@/lib/pattern-engine";
import { cn } from "@/lib/utils";

const TITLE = "How Aurollis works — from daily logs to an early heads-up";
const DESCRIPTION =
  "How Aurollis builds a personal baseline from 28 days of your data, compares the last 7 days against it, and decides between Normal, Change and Important.";

export const Route = createFileRoute("/how-it-works")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HowItWorksPage,
});

const LEVELS: Record<ChangeLevel, { label: string; text: string; bg: string; body: string }> = {
  normal: {
    label: "Normal variation",
    text: "text-status-normal",
    bg: "bg-status-normal",
    body: "Inside your usual day-to-day wobble. Aurollis stays quiet.",
  },
  mild: {
    label: "Mild change",
    text: "text-status-change",
    bg: "bg-status-change",
    body: "Outside your typical range. Worth noting, and it counts toward a pattern.",
  },
  significant: {
    label: "Significant change",
    text: "text-status-important",
    bg: "bg-status-important",
    body: "At least twice your usual variation away from your normal. Enough to change the status by itself.",
  },
};

const STATUS_RULES = [
  {
    label: "Normal",
    text: "text-status-normal",
    bg: "bg-status-normal",
    rule: "Fewer than two signals are outside your range, and none is significant.",
  },
  {
    label: "Change",
    text: "text-status-change",
    bg: "bg-status-change",
    rule: "Two or more signals are outside your range, or one has changed significantly.",
  },
  {
    label: "Important",
    text: "text-status-important",
    bg: "bg-status-important",
    rule: "The change has lasted three days or more across at least two signals, and one is significant or three have moved.",
  },
];

function RangeExplorer() {
  const [z, setZ] = useState(1.4);
  const level = levelFor(z);
  const ui = LEVELS[level];

  return (
    <div className="glass-panel p-6 sm:p-9">
      <div className="grid gap-8 md:grid-cols-2 md:items-center">
        <div>
          <label htmlFor="range-z" className="eyebrow">
            Drag: how far from your usual?
          </label>
          <div className="relative mt-6 h-10">
            <div className="absolute inset-x-0 top-1/2 flex h-2.5 -translate-y-1/2 overflow-hidden rounded-full">
              <span className="w-1/3 bg-status-normal/60" />
              <span className="w-1/3 bg-status-change/60" />
              <span className="w-1/3 bg-status-important/60" />
            </div>
            <input
              id="range-z"
              type="range"
              min={0}
              max={3}
              step={0.05}
              value={z}
              onChange={(event) => setZ(Number(event.target.value))}
              aria-valuetext={`${z.toFixed(1)} times your usual variation: ${ui.label}`}
              className="slider-thumb absolute inset-0 w-full cursor-pointer appearance-none bg-transparent outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>
          <div className="mt-1 grid grid-cols-3 text-xs text-muted-foreground">
            <span>your usual</span>
            <span className="text-center">1× variation</span>
            <span className="text-right">3× variation</span>
          </div>
        </div>
        <div aria-live="polite">
          <p className="font-display text-5xl font-medium tabular-nums">
            {z.toFixed(1)}
            <span className="ml-2 text-base text-muted-foreground">× your usual variation</span>
          </p>
          <motion.div
            key={level}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <p
              data-testid="range-level"
              className={cn("mt-4 text-sm font-bold uppercase tracking-[0.2em]", ui.text)}
            >
              {ui.label}
            </p>
            <p className="mt-2 text-base leading-relaxed text-muted-foreground">{ui.body}</p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

function Windows() {
  return (
    <div className="glass-panel p-6 sm:p-9">
      <div className="flex gap-[3px] sm:gap-1.5">
        {Array.from({ length: 35 }, (_, i) => {
          const recent = i >= 28;
          return (
            <motion.span
              key={i}
              initial={{ scaleY: 0.2, opacity: 0 }}
              whileInView={{ scaleY: 1, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.025, duration: 0.45 }}
              className={cn(
                "h-16 flex-1 origin-bottom rounded-full",
                recent ? "bg-brand" : "bg-accent",
              )}
            />
          );
        })}
      </div>
      <div className="mt-4 grid grid-cols-[4fr_1fr] gap-2 text-xs sm:text-sm">
        <p className="text-muted-foreground">
          <span className="font-semibold text-foreground">28 days</span> · your personal baseline
        </p>
        <p className="text-right text-brand">
          <span className="font-semibold">7 days</span> · recent
        </p>
      </div>
    </div>
  );
}

function HowItWorksPage() {
  const listRef = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: listRef, offset: ["start 70%", "end 60%"] });
  const line = useSpring(scrollYProgress, { stiffness: 90, damping: 24 });

  return (
    <>
      <section className="mx-auto max-w-6xl px-5 pt-36 text-center sm:px-8 sm:pt-44">
        <p className="eyebrow">How it works</p>
        <motion.h1
          initial={{ opacity: 0, y: 24, filter: "blur(10px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto mt-5 max-w-3xl text-5xl font-medium leading-[1.05] sm:text-6xl"
        >
          Your history is the <span className="text-aura">yardstick</span>
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.7 }}
          className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground"
        >
          No hidden scoring and no population averages. The rules are simple, repeatable and
          explained here in full.
        </motion.p>
      </section>

      <section className="mx-auto max-w-3xl px-5 pt-20 sm:px-8">
        <ol ref={listRef} className="relative space-y-6 pl-12 sm:pl-16">
          <span
            aria-hidden
            className="absolute bottom-4 left-[1.1rem] top-4 w-px bg-border sm:left-6"
          />
          <motion.span
            aria-hidden
            style={{ scaleY: line, background: "var(--gradient-aura)" }}
            className="absolute bottom-4 left-[1.1rem] top-4 w-px origin-top sm:left-6"
          />
          {STEPS.map((step, i) => {
            const Icon = step.icon;
            return (
              <li key={step.title} className="relative">
                <motion.span
                  initial={{ scale: 0.4, opacity: 0 }}
                  whileInView={{ scale: 1, opacity: 1 }}
                  viewport={{ once: true, margin: "-120px" }}
                  transition={{ type: "spring", stiffness: 260, damping: 18 }}
                  className="absolute -left-12 top-5 grid size-9 place-items-center rounded-full bg-card text-brand ring-1 ring-glass-edge sm:-left-16 sm:size-12"
                >
                  <Icon className="size-4 sm:size-5" aria-hidden />
                </motion.span>
                <Reveal>
                  <SpotlightCard tilt={3} className="p-6 sm:p-7">
                    <p className="text-[11px] font-semibold tabular-nums tracking-widest text-muted-foreground">
                      STEP 0{i + 1}
                    </p>
                    <h2 className="mt-2 text-2xl font-medium">{step.title}</h2>
                    <p className="mt-3 text-base leading-relaxed text-muted-foreground">
                      {step.body}
                    </p>
                  </SpotlightCard>
                </Reveal>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="mx-auto max-w-6xl px-5 pt-28 sm:px-8">
        <SectionHeading
          eyebrow="Two windows"
          title="Five weeks of you"
          lead="The most recent 7 days are compared with the 28 days before them. Until there is about a week of history, Aurollis says it is still learning rather than guessing."
        />
        <ScrollEnter from="right" className="mt-10">
          <Windows />
        </ScrollEnter>
      </section>

      <section className="mx-auto max-w-6xl px-5 pt-28 sm:px-8">
        <SectionHeading
          eyebrow="One signal"
          title="How big is a change?"
          lead="Each signal is judged by your own usual variation, so a restless sleeper and a steady one get different thresholds. Only the worrying direction counts: less sleep, fewer steps, less water, a higher resting heart rate."
        />
        <ScrollEnter from="left" className="mt-10">
          <RangeExplorer />
        </ScrollEnter>
      </section>

      <section className="mx-auto max-w-6xl px-5 pt-28 sm:px-8">
        <SectionHeading
          eyebrow="All signals together"
          title="When the status changes"
          lead="Signals are read as a group, and persistence matters more than a single odd day."
        />
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {STATUS_RULES.map((item, i) => (
            <Reveal key={item.label} delay={i * 0.08}>
              <SpotlightCard className="h-full p-6 sm:p-7">
                <span className="relative grid size-8 place-items-center">
                  <span
                    className={cn(
                      "absolute inset-0 animate-[pulse-ring_2.4s_ease-out_infinite] rounded-full",
                      item.bg,
                    )}
                  />
                  <span className={cn("relative size-3.5 rounded-full", item.bg)} />
                </span>
                <h3 className={cn("mt-5 text-xs font-bold uppercase tracking-[0.2em]", item.text)}>
                  {item.label}
                </h3>
                <p className="mt-3 text-base leading-relaxed">{item.rule}</p>
              </SpotlightCard>
            </Reveal>
          ))}
        </div>
        <Reveal className="mt-6 text-center">
          <Link
            to="/"
            hash="simulator"
            className="glass-chip group inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold transition-colors hover:bg-accent"
          >
            Test these rules in the simulator
            <ArrowRight
              className="size-4 transition-transform group-hover:translate-x-1"
              aria-hidden
            />
          </Link>
        </Reveal>
      </section>

      <section className="mx-auto max-w-6xl px-5 pt-28 sm:px-8">
        <SectionHeading
          eyebrow="Over time"
          title="A week, seen through the timeline"
          lead="Hover or tap a day to see how each signal sat against the baseline."
        />
        <ScrollEnter from="right" className="mt-10">
          <TimelineDemo />
        </ScrollEnter>
      </section>

      <CtaBand
        title="Simple rules. Your data. Clear answers."
        lead="Open Aurollis and see the whole loop running on a sample history in Demo Mode."
      />
    </>
  );
}
