import {
  ArrowDown,
  Bluetooth,
  FileClock,
  HeartPulse,
  ShieldPlus,
  Siren,
  type LucideIcon,
} from "lucide-react";
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
  type MotionStyle,
  type MotionValue,
} from "motion/react";
import { useRef, useState } from "react";

import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { cn } from "@/lib/utils";

import { Waveform } from "./Waveform";
import { Watch3D } from "./Watch3D";

export type WatchFeature = {
  icon: LucideIcon;
  title: string;
  body: string;
  /** Whether this already works inside the app, or is still on the way. */
  state: "today" | "planned";
};

export const WATCH_FEATURES: WatchFeature[] = [
  {
    icon: Siren,
    title: "SOS from your wrist",
    body: "One press on the watch sends an SOS straight to Aurollis. You can try it today with the simulated watch button inside Smart Aid.",
    state: "today",
  },
  {
    icon: ShieldPlus,
    title: "Emergency Mode opens by itself",
    body: "A watch SOS starts the same calm flow as the in-app button: your location and a health summary are saved, with clear first-response guidance on screen.",
    state: "today",
  },
  {
    icon: FileClock,
    title: "An incident record that says where it came from",
    body: "Every SOS is saved as a record, marked as coming from the Smart Aid Watch, so the story of what happened is never lost.",
    state: "today",
  },
  {
    icon: HeartPulse,
    title: "Live health data from the wrist",
    body: "The goal is for the watch to feed your signals in by itself instead of you logging them. This is not available yet.",
    state: "planned",
  },
  {
    icon: Bluetooth,
    title: "Ready for a real connection",
    body: "The app is already built so a future Bluetooth watch or companion app can plug in without changing the emergency flow. No watch is connected today.",
    state: "planned",
  },
];

export const STATE_LABEL: Record<WatchFeature["state"], string> = {
  today: "Works in the app today (simulated watch)",
  planned: "Planned, not available yet",
};

export function StateChip({
  state,
  className,
}: {
  state: WatchFeature["state"];
  className?: string;
}) {
  return (
    <span
      className={cn(
        "glass-chip inline-flex items-center gap-2 px-3.5 py-1.5 text-xs font-medium text-muted-foreground",
        className,
      )}
    >
      <span
        className={cn(
          "size-1.5 rounded-full",
          state === "today" ? "bg-status-normal" : "bg-status-change",
        )}
      />
      {STATE_LABEL[state]}
    </span>
  );
}

/** Flat fallback watch used when WebGL is unavailable and for reduced-motion static views. */
export function WatchDevice({
  className,
  strapStyle,
  faceStyle,
}: {
  className?: string;
  strapStyle?: MotionStyle;
  faceStyle?: MotionStyle;
}) {
  return (
    <div className={cn("relative aspect-[5/6]", className)} aria-hidden>
      <motion.div
        style={strapStyle ?? {}}
        className="absolute inset-x-[16%] -top-[30%] bottom-1/2 rounded-t-[2rem] bg-linear-to-b from-transparent to-muted-foreground/30"
      />
      <motion.div
        style={strapStyle ?? {}}
        className="absolute inset-x-[16%] -bottom-[30%] top-1/2 rounded-b-[2rem] bg-linear-to-t from-transparent to-muted-foreground/30"
      />
      <motion.div
        style={strapStyle ?? {}}
        className="absolute -right-[4%] top-[34%] h-[16%] w-[6%] rounded-full bg-muted-foreground/50"
      />
      <div
        className="relative h-full w-full rounded-[26%/22%] p-[4.5%]"
        style={{
          background: "var(--gradient-aura)",
          boxShadow: "0 40px 90px -40px color-mix(in oklab, var(--aura-a) 80%, transparent)",
        }}
      >
        <div className="relative h-full w-full overflow-hidden rounded-[24%/20%] bg-background">
          <motion.div
            style={faceStyle ?? {}}
            className="flex h-full flex-col items-center justify-between px-[10%] py-[12%] text-center"
          >
            <p className="flex items-center gap-1.5 text-[0.6rem] font-semibold uppercase tracking-[0.18em] text-status-normal">
              <span className="size-1.5 rounded-full bg-status-normal" /> Normal
            </p>
            <div>
              <p className="font-display text-[2.6rem] font-medium leading-none tabular-nums">
                10:09
              </p>
              <Waveform className="mt-1 h-6 text-foreground" />
            </div>
            <p className="rounded-full bg-status-important-soft px-3 py-1 text-[0.65rem] font-bold tracking-widest text-status-important">
              SOS
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

const INSIDE_START = 0.38;
const INSIDE_END = 0.975;

function InsideFeature({
  feature,
  index,
  total,
  progress,
}: {
  feature: WatchFeature;
  index: number;
  total: number;
  progress: MotionValue<number>;
}) {
  const span = (INSIDE_END - INSIDE_START) / total;
  const a = INSIDE_START + index * span;
  const last = index === total - 1;
  const stops = last ? [a, a + 0.028, 1] : [a, a + 0.028, a + span - 0.028, a + span];
  const opacity = useTransform(progress, stops, last ? [0, 1, 1] : [0, 1, 1, 0]);
  const y = useTransform(progress, stops, last ? [70, 0, 0] : [70, 0, 0, -70]);
  const scale = useTransform(progress, stops, last ? [0.94, 1, 1] : [0.94, 1, 1, 1.04]);
  const filter = useTransform(
    progress,
    stops,
    last
      ? ["blur(12px)", "blur(0px)", "blur(0px)"]
      : ["blur(12px)", "blur(0px)", "blur(0px)", "blur(12px)"],
  );
  const Icon = feature.icon;

  return (
    <motion.article
      style={{ opacity, y, scale, filter }}
      className="absolute inset-0 grid place-items-center px-5 pb-20 pt-24 sm:px-8"
    >
      <div className="glass-panel relative w-full max-w-3xl overflow-hidden p-8 sm:p-12">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-4 -top-8 font-display text-[10rem] font-semibold leading-none text-foreground/[0.05] select-none sm:text-[13rem]"
        >
          0{index + 1}
        </div>
        <div
          aria-hidden
          className="pointer-events-none absolute -left-24 -top-24 size-64 rounded-full opacity-50 blur-3xl"
          style={{
            background:
              "radial-gradient(circle, color-mix(in oklab, var(--aura-a) 45%, transparent), transparent 68%)",
          }}
        />
        <div className="relative flex items-center justify-between gap-4">
          <span className="grid size-14 place-items-center rounded-2xl bg-brand-soft text-brand sm:size-16">
            <Icon className="size-6 sm:size-7" aria-hidden />
          </span>
          <p className="font-display text-sm font-semibold tabular-nums tracking-[0.28em] text-muted-foreground">
            0{index + 1} <span className="text-muted-foreground/50">/ 0{total}</span>
          </p>
        </div>
        <h2 className="relative mt-7 text-3xl font-medium leading-[1.08] sm:text-5xl">
          {feature.title}
        </h2>
        <p className="relative mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          {feature.body}
        </p>
        <div className="relative mt-8">
          <StateChip state={feature.state} />
        </div>
      </div>
    </motion.article>
  );
}

function RailItem({
  feature,
  index,
  total,
  progress,
}: {
  feature: WatchFeature;
  index: number;
  total: number;
  progress: MotionValue<number>;
}) {
  const span = (INSIDE_END - INSIDE_START) / total;
  const a = INSIDE_START + index * span;
  const stops = [a - 0.012, a + 0.03, a + span - 0.03, a + span + 0.012];
  const last = index === total - 1;
  const active = useTransform(progress, stops, [0, 1, 1, last ? 1 : 0]);
  const width = useTransform(active, (v) => 10 + v * 26);
  const opacity = useTransform(active, [0, 1], [0.35, 1]);
  const labelOpacity = useTransform(active, [0, 1], [0, 1]);
  const labelX = useTransform(active, [0, 1], [8, 0]);

  return (
    <div className="flex items-center gap-3 md:justify-end">
      <motion.span
        style={{ opacity: labelOpacity, x: labelX }}
        className="hidden whitespace-nowrap text-xs font-medium text-muted-foreground md:block"
      >
        {feature.title}
      </motion.span>
      <motion.span style={{ width, opacity }} className="h-1.5 rounded-full bg-foreground" />
    </div>
  );
}

function InsideRail({ progress }: { progress: MotionValue<number> }) {
  return (
    <div
      aria-hidden
      className="absolute inset-x-0 bottom-5 z-20 flex items-center justify-center gap-2 md:inset-x-auto md:bottom-auto md:left-auto md:right-7 md:top-1/2 md:-translate-y-1/2 md:flex-col md:items-end md:gap-3"
    >
      {WATCH_FEATURES.map((feature, i) => (
        <RailItem
          key={feature.title}
          feature={feature}
          index={i}
          total={WATCH_FEATURES.length}
          progress={progress}
        />
      ))}
    </div>
  );
}

function HeroCopy() {
  return (
    <>
      <p className="eyebrow">Smart Aid Watch · concept preview</p>
      <h1 className="mt-3 text-4xl font-medium leading-[1.05] sm:text-6xl">
        Help, one press <span className="text-aura">away.</span>
      </h1>
      <p className="mx-auto mt-5 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
        A wrist companion for Aurollis Smart Aid. Scroll to bring it in from the side, then step
        inside the screen.
      </p>
    </>
  );
}

/** Scroll story: the watch swings in from the side, grows until you are inside its screen, then its features pass one by one. */
export function WatchJourney() {
  const ref = useRef<HTMLElement>(null);
  const reduced = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const progress = useSpring(scrollYProgress, { stiffness: 105, damping: 27, restDelta: 0.0004 });
  const [inStage, setInStage] = useState(true);

  useMotionValueEvent(progress, "change", (value) => {
    setInStage(value < 0.37);
  });

  const introOpacity = useTransform(progress, [0.015, 0.1], [1, 0]);
  const introY = useTransform(progress, [0.015, 0.1], [0, -70]);
  const cueOpacity = useTransform(progress, [0, 0.04], [1, 0]);
  const specOpacity = useTransform(progress, [0.05, 0.095, 0.135, 0.165], [0, 1, 1, 0]);
  const stageOpacity = useTransform(progress, [0.325, 0.375], [1, 0]);
  const stageScale = useTransform(progress, [0.325, 0.375], [1, 1.05]);
  const insideOpacity = useTransform(progress, [0.33, 0.38], [0, 1]);
  const ringRotate = useTransform(progress, [0.36, 1], [0, 220]);
  const ringScale = useTransform(progress, [0.36, 0.46, 1], [0.55, 1, 1.25]);

  if (reduced) {
    return (
      <section ref={ref} className="mx-auto max-w-3xl px-5 pt-36 text-center sm:px-8 sm:pt-44">
        <HeroCopy />
        <div className="relative mx-auto mt-6 h-[46svh] max-w-xl">
          <Watch3D
            variant="still"
            className="absolute inset-0"
            fallback={<WatchDevice className="mx-auto my-10 h-64" />}
          />
        </div>
        <ol className="mt-10 grid gap-4 text-left">
          {WATCH_FEATURES.map((feature) => (
            <li key={feature.title} className="glass-panel p-6">
              <h2 className="text-xl font-medium">{feature.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{feature.body}</p>
              <StateChip state={feature.state} className="mt-4" />
            </li>
          ))}
        </ol>
      </section>
    );
  }

  return (
    <section ref={ref} className="relative h-[760vh]" aria-label="Step inside the Smart Aid Watch">
      <div className="sticky top-0 h-svh overflow-hidden">
        {/* 3D watch stage */}
        <motion.div
          style={{ opacity: stageOpacity, scale: stageScale }}
          className="absolute inset-0 will-change-transform"
        >
          <div aria-hidden className="absolute inset-0 grid place-items-center">
            <div
              className="size-[78vmin] rounded-full opacity-70 blur-3xl"
              style={{
                background:
                  "radial-gradient(circle, color-mix(in oklab, var(--aura-a) 42%, transparent), transparent 65%)",
              }}
            />
          </div>
          <div aria-hidden className="absolute inset-0 grid place-items-center">
            <svg viewBox="0 0 800 800" className="size-[92vmin] max-w-none opacity-50">
              <defs>
                <linearGradient id="watch-orbit" x1="0" x2="1" y1="0" y2="1">
                  <stop offset="0" stopColor="var(--aura-b)" />
                  <stop offset="0.5" stopColor="var(--aura-a)" />
                  <stop offset="1" stopColor="var(--aura-c)" />
                </linearGradient>
              </defs>
              <circle
                cx="400"
                cy="400"
                r="392"
                fill="none"
                stroke="url(#watch-orbit)"
                strokeWidth="1"
                strokeDasharray="2 14"
              />
              <circle
                cx="400"
                cy="400"
                r="330"
                fill="none"
                stroke="url(#watch-orbit)"
                strokeWidth="1.4"
                strokeDasharray="300 1800"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <Watch3D
            variant="story"
            progress={progress}
            paused={!inStage}
            className="absolute inset-0"
            fallback={<WatchDevice className="h-[42svh]" />}
          />
        </motion.div>

        {/* Hero copy */}
        <motion.div
          style={{ opacity: introOpacity, y: introY }}
          className="absolute inset-x-0 top-[12svh] z-20 px-5 text-center sm:top-[11svh]"
        >
          <HeroCopy />
        </motion.div>

        {/* Product callouts */}
        <motion.div
          style={{ opacity: specOpacity }}
          className="pointer-events-none absolute inset-0 z-20 hidden md:block"
        >
          <div className="absolute left-[7%] top-[54%] flex items-center gap-3 text-xs font-medium tracking-wide text-muted-foreground">
            <span className="h-px w-10 bg-border" /> Titanium case · 46 mm
          </div>
          <div className="absolute right-[7%] top-[63%] flex items-center gap-3 text-xs font-medium tracking-wide text-muted-foreground">
            Sapphire glass · Always-on <span className="h-px w-10 bg-border" />
          </div>
        </motion.div>

        {/* Scroll cue */}
        <motion.div
          style={{ opacity: cueOpacity }}
          className="absolute inset-x-0 bottom-[5svh] z-20 flex justify-center px-5"
        >
          <span className="glass-chip inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold">
            Scroll to bring it in <ArrowDown className="size-4 animate-bounce" aria-hidden />
          </span>
        </motion.div>

        {/* Inside the screen */}
        <motion.div
          style={{ opacity: insideOpacity }}
          className="pointer-events-none absolute inset-0 z-30 bg-background"
        >
          <div
            aria-hidden
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 75% 55% at 50% 45%, color-mix(in oklab, var(--aura-a) 20%, transparent), transparent 70%)",
            }}
          />
          <motion.div
            aria-hidden
            style={{ rotate: ringRotate, scale: ringScale }}
            className="absolute inset-0 grid place-items-center"
          >
            <svg viewBox="0 0 800 800" className="h-[150vmin] w-[150vmin] max-w-none">
              <defs>
                <linearGradient id="watch-ring" x1="0" x2="1" y1="0" y2="1">
                  <stop offset="0" stopColor="var(--aura-b)" />
                  <stop offset="0.5" stopColor="var(--aura-a)" />
                  <stop offset="1" stopColor="var(--aura-c)" />
                </linearGradient>
              </defs>
              <circle
                cx="400"
                cy="400"
                r="390"
                fill="none"
                stroke="url(#watch-ring)"
                strokeWidth="1.2"
                strokeDasharray="2 14"
                opacity="0.7"
              />
              <circle
                cx="400"
                cy="400"
                r="320"
                fill="none"
                stroke="url(#watch-ring)"
                strokeWidth="2.4"
                strokeDasharray="520 1500"
                strokeLinecap="round"
              />
              <circle
                cx="400"
                cy="400"
                r="250"
                fill="none"
                stroke="url(#watch-ring)"
                strokeWidth="1"
                strokeDasharray="1 22"
                opacity="0.6"
              />
            </svg>
          </motion.div>
          <div
            aria-hidden
            className="absolute bottom-6 left-6 hidden text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground/70 sm:block"
          >
            Inside the watch
          </div>
          {WATCH_FEATURES.map((feature, i) => (
            <InsideFeature
              key={feature.title}
              feature={feature}
              index={i}
              total={WATCH_FEATURES.length}
              progress={progress}
            />
          ))}
          <InsideRail progress={progress} />
        </motion.div>
      </div>
    </section>
  );
}
