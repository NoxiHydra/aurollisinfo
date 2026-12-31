import { createFileRoute } from "@tanstack/react-router";
import {
  Activity,
  Brain,
  CalendarClock,
  Download,
  HeartPulse,
  LayoutDashboard,
  MapPin,
  Mic,
  Palette,
  PlayCircle,
  RefreshCcw,
  ShieldPlus,
  Siren,
  Watch,
  type LucideIcon,
} from "lucide-react";
import { motion } from "motion/react";
import { useState, type ReactNode } from "react";

import { AssistantDemo } from "@/components/site/AssistantDemo";
import { BmiDemo } from "@/components/site/BmiDemo";
import { CtaBand } from "@/components/site/CtaBand";
import { Reveal, SectionHeading } from "@/components/site/Reveal";
import { ScrollEnter } from "@/components/site/ScrollEnter";
import { SpotlightCard } from "@/components/site/SpotlightCard";
import { TimelineDemo } from "@/components/site/TimelineDemo";
import { SCENARIOS, detectPattern, type PatternStatus } from "@/lib/pattern-engine";
import { cn } from "@/lib/utils";

const TITLE = "Features — everything inside Aurollis";
const DESCRIPTION =
  "A tour of the Aurollis screens: Dashboard, Vitals, Insights, Timeline, AI Assistant and Smart Aid, with working demos of each.";

export const Route = createFileRoute("/features")({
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
  component: FeaturesPage,
});

const SECTIONS: { id: string; label: string; icon: LucideIcon }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "vitals", label: "Vitals", icon: HeartPulse },
  { id: "insights", label: "Insights", icon: Brain },
  { id: "timeline", label: "Timeline", icon: CalendarClock },
  { id: "ai-assistant", label: "AI Assistant", icon: Activity },
  { id: "smart-aid", label: "Smart Aid", icon: ShieldPlus },
];

const STATUS_UI: Record<PatternStatus, { label: string; text: string; bg: string; soft: string }> =
  {
    normal: {
      label: "Normal",
      text: "text-status-normal",
      bg: "bg-status-normal",
      soft: "bg-status-normal-soft",
    },
    change: {
      label: "Change",
      text: "text-status-change",
      bg: "bg-status-change",
      soft: "bg-status-change-soft",
    },
    important: {
      label: "Important",
      text: "text-status-important",
      bg: "bg-status-important",
      soft: "bg-status-important-soft",
    },
  };

const EXTRAS = [
  {
    icon: PlayCircle,
    title: "Demo Mode",
    body: "Three stages of sample data: a stable baseline, an unusual pattern, and a return to baseline. Sample entries are always labelled.",
  },
  {
    icon: Mic,
    title: "Hands-free voice",
    body: "Turn on wake-word listening, say “Hey Aurollis” on any page and ask your question out loud.",
  },
  {
    icon: RefreshCcw,
    title: "Optional account",
    body: "Works without signing in. Create an account to sync measurements, BMI history and Smart Aid reports across devices.",
  },
  {
    icon: Download,
    title: "Install it",
    body: "Add Aurollis to your phone's home screen and open it like any other app.",
  },
  {
    icon: Palette,
    title: "Your look",
    body: "Light or dark, glass or solid panels, and five aura colour moods.",
  },
  {
    icon: Watch,
    title: "Watch-ready",
    body: "A Smart Aid Watch is planned. Today the watch SOS is a simulation for testing only; no hardware is connected.",
  },
];

function FeatureRow({
  id,
  icon: Icon,
  eyebrow,
  title,
  body,
  points,
  children,
  flip = false,
}: {
  id: string;
  icon: LucideIcon;
  eyebrow: string;
  title: string;
  body: string;
  points: string[];
  children: ReactNode;
  flip?: boolean;
}) {
  return (
    <section
      id={id}
      className="mx-auto grid max-w-6xl scroll-mt-28 items-center gap-10 px-5 pt-28 sm:px-8 lg:grid-cols-2"
    >
      <Reveal className={cn(flip && "lg:order-2")}>
        <span className="grid size-12 place-items-center rounded-2xl bg-brand-soft text-brand">
          <Icon className="size-6" aria-hidden />
        </span>
        <p className="eyebrow mt-6">{eyebrow}</p>
        <h2 className="mt-3 text-3xl font-medium leading-[1.1] sm:text-4xl">{title}</h2>
        <p className="mt-4 text-base leading-relaxed text-muted-foreground">{body}</p>
        <ul className="mt-6 space-y-3">
          {points.map((point) => (
            <li key={point} className="flex gap-3 text-sm leading-relaxed">
              <span className="mt-2 size-1.5 shrink-0 rounded-full bg-brand" />
              {point}
            </li>
          ))}
        </ul>
      </Reveal>
      <ScrollEnter from={flip ? "left" : "right"} className={cn(flip && "lg:order-1")}>
        {children}
      </ScrollEnter>
    </section>
  );
}

function DashboardDemo() {
  const [status, setStatus] = useState<PatternStatus>("normal");
  const scenario = SCENARIOS[status];
  const pattern = detectPattern(scenario.recent, scenario.durationDays);
  const ui = STATUS_UI[status];

  return (
    <div className="glass-panel p-6 sm:p-7">
      <div role="tablist" aria-label="Status examples" className="flex gap-1.5">
        {(Object.keys(STATUS_UI) as PatternStatus[]).map((key) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={status === key}
            onClick={() => setStatus(key)}
            className={cn(
              "relative flex-1 rounded-full px-3 py-2 text-sm font-semibold transition-colors",
              status === key
                ? "text-primary-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {status === key ? (
              <motion.span
                layoutId="dash-pill"
                className="absolute inset-0 rounded-full bg-primary"
                transition={{ type: "spring", stiffness: 400, damping: 32 }}
              />
            ) : null}
            <span className="relative">{STATUS_UI[key].label}</span>
          </button>
        ))}
      </div>
      <motion.div
        key={status}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className={cn("mt-5 rounded-3xl p-6", ui.soft)}
        aria-live="polite"
      >
        <div className="flex items-center gap-3">
          <span className="relative grid size-8 place-items-center">
            <span
              className={cn(
                "absolute inset-0 animate-[pulse-ring_2.4s_ease-out_infinite] rounded-full",
                ui.bg,
              )}
            />
            <span className={cn("relative size-3.5 rounded-full", ui.bg)} />
          </span>
          <p className={cn("text-xs font-bold uppercase tracking-[0.2em]", ui.text)}>{ui.label}</p>
        </div>
        <p className="mt-4 font-display text-xl font-medium leading-snug sm:text-2xl">
          {pattern.headline}
        </p>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{pattern.summary}</p>
      </motion.div>
    </div>
  );
}

function InsightsDemo() {
  const pattern = detectPattern(SCENARIOS.important.recent, SCENARIOS.important.durationDays);
  return (
    <div className="glass-panel p-6 sm:p-7">
      <div className="grid grid-cols-3 gap-3 text-center">
        {[
          ["Pattern strength", `${pattern.strength}/100`],
          ["Duration", `${pattern.durationDays} days`],
          ["Signals moved", `${pattern.drivers.length} of 4`],
        ].map(([label, value]) => (
          <div key={label} className="glass-tile p-4">
            <p className="font-display text-xl font-medium tabular-nums sm:text-2xl">{value}</p>
            <p className="mt-1 text-[11px] leading-tight text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>
      <ul className="mt-5 space-y-4">
        {pattern.changes.map((change, i) => (
          <li key={change.key}>
            <div className="flex justify-between text-sm">
              <span>{change.label}</span>
              <span className="tabular-nums text-status-important">
                {change.deviationPct > 0 ? "+" : ""}
                {change.deviationPct.toFixed(change.key === "restingHr" ? 1 : 0)}%
              </span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-accent">
              <motion.div
                className="h-full rounded-full bg-status-important"
                initial={{ width: 0 }}
                whileInView={{ width: `${Math.min(100, Math.abs(change.adverseZ) * 22)}%` }}
                viewport={{ once: true }}
                transition={{ duration: 1, delay: 0.2 + i * 0.12, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-5 text-xs text-muted-foreground">
        Sample numbers. Strength describes the signal, not medical certainty.
      </p>
    </div>
  );
}

function SmartAidDemo() {
  const steps = [
    {
      icon: Siren,
      title: "You activate Emergency Mode",
      body: "By button, by saying “Aurollis, I need help” with voice SOS on, or hands-free.",
    },
    {
      icon: MapPin,
      title: "A record is saved",
      body: "Your location (if you allow it) and a health summary are saved as an emergency record for the responder console.",
    },
    {
      icon: ShieldPlus,
      title: "You stay in control",
      body: "Calling, messaging and sharing always ask for your confirmation first.",
    },
  ];
  const [active, setActive] = useState(0);
  return (
    <div className="glass-panel p-6 sm:p-7">
      <ol className="space-y-2">
        {steps.map((step, i) => {
          const Icon = step.icon;
          const on = i === active;
          return (
            <li key={step.title}>
              <button
                type="button"
                aria-expanded={on}
                onClick={() => setActive(i)}
                onMouseEnter={() => setActive(i)}
                className={cn(
                  "flex w-full gap-4 rounded-2xl p-4 text-left transition-colors",
                  on ? "bg-status-important-soft" : "hover:bg-accent",
                )}
              >
                <span
                  className={cn(
                    "grid size-10 shrink-0 place-items-center rounded-full transition-colors",
                    on
                      ? "bg-status-important text-primary-foreground"
                      : "bg-accent text-muted-foreground",
                  )}
                >
                  <Icon className="size-5" aria-hidden />
                </span>
                <span>
                  <span className="block font-medium">{step.title}</span>
                  <motion.span
                    initial={false}
                    animate={{ height: on ? "auto" : 0, opacity: on ? 1 : 0 }}
                    className="block overflow-hidden text-sm leading-relaxed text-muted-foreground"
                  >
                    <span className="block pt-1">{step.body}</span>
                  </motion.span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      <p className="glass-tile mt-4 p-4 text-xs leading-relaxed text-muted-foreground">
        Honest limits: Smart Aid never replaces emergency services. Automatic routing to emergency
        departments is not confirmed. When someone is in danger, call your local emergency number
        directly.
      </p>
    </div>
  );
}

function FeaturesPage() {
  return (
    <>
      <section className="mx-auto max-w-6xl px-5 pt-36 text-center sm:px-8 sm:pt-44">
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="eyebrow">
          Features
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 24, filter: "blur(10px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto mt-5 max-w-3xl text-5xl font-medium leading-[1.05] sm:text-6xl"
        >
          Six screens that <span className="text-aura">know your normal</span>
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.7 }}
          className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground"
        >
          Every demo on this page is live. Tap, drag and switch things to see how each part of
          Aurollis behaves.
        </motion.p>
        <motion.nav
          aria-label="Feature sections"
          initial="hidden"
          animate="show"
          variants={{ show: { transition: { staggerChildren: 0.06, delayChildren: 0.4 } } }}
          className="mt-10 flex flex-wrap justify-center gap-2"
        >
          {SECTIONS.map((section) => {
            const Icon = section.icon;
            return (
              <motion.a
                key={section.id}
                href={`#${section.id}`}
                variants={{ hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } }}
                whileHover={{ y: -3 }}
                className="glass-chip inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                <Icon className="size-4" aria-hidden /> {section.label}
              </motion.a>
            );
          })}
        </motion.nav>
      </section>

      <FeatureRow
        id="dashboard"
        icon={LayoutDashboard}
        eyebrow="Dashboard"
        title="Your status, understood in seconds"
        body="The home screen leads with one clear answer to “how am I doing compared with my normal pattern?”"
        points={[
          "Three calm states: Normal, Change and Important.",
          "A Why? button on every status.",
          "Only your real logged measurements are shown. Nothing is invented.",
        ]}
      >
        <DashboardDemo />
      </FeatureRow>

      <FeatureRow
        id="vitals"
        icon={HeartPulse}
        eyebrow="Vitals"
        title="A few seconds of logging a day"
        body="Enter sleep, steps, water and resting heart rate, review your history, and work out your BMI. Every entry feeds your personal baseline."
        points={[
          "Four core signals plus BMI with saved history.",
          "Works on this device without an account.",
          "Try the calculator: it is the real one.",
        ]}
        flip
      >
        <BmiDemo />
      </FeatureRow>

      <FeatureRow
        id="insights"
        icon={Brain}
        eyebrow="Insights"
        title="The detail behind the status"
        body="See your current baseline, how far each signal has moved, how long the pattern has lasted and how strong the signal is."
        points={[
          "Pattern strength from 0 to 100, labelled Weak, Moderate or Strong.",
          "Signals ranked by how much they contributed.",
          "Plain-language observations for every signal, including the stable ones.",
        ]}
      >
        <InsightsDemo />
      </FeatureRow>

      <section id="timeline" className="mx-auto max-w-6xl scroll-mt-28 px-5 pt-28 sm:px-8">
        <SectionHeading
          eyebrow="Timeline"
          title="Watch a pattern form, and fade"
          lead="A day-by-day view of how your measurements moved away from, and back toward, your baseline. Hover or tap a day."
        />
        <Reveal className="mt-10">
          <TimelineDemo />
        </Reveal>
      </section>

      <section id="ai-assistant" className="mx-auto max-w-6xl scroll-mt-28 px-5 pt-28 sm:px-8">
        <SectionHeading
          eyebrow="AI Assistant"
          title="Ask about your own numbers"
          lead="The assistant is given your real baseline and recent changes, so it explains instead of guessing. If the data is not there, it says so."
        />
        <Reveal className="mt-10">
          <AssistantDemo />
        </Reveal>
      </section>

      <FeatureRow
        id="smart-aid"
        icon={ShieldPlus}
        eyebrow="Smart Aid"
        title="Calm help when something goes wrong"
        body="Report an incident and get immediate, non-diagnostic first-response guidance, or activate Emergency Mode when you need urgent help."
        points={[
          "Incident reports with a type, location and short description.",
          "Opt-in voice SOS that listens on your device.",
          "A password-protected console for authorised responders.",
        ]}
        flip
      >
        <SmartAidDemo />
      </FeatureRow>

      <section className="mx-auto max-w-6xl px-5 pt-28 sm:px-8">
        <SectionHeading eyebrow="Also inside" title="The small things that make it usable" />
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {EXTRAS.map((extra, i) => {
            const Icon = extra.icon;
            return (
              <Reveal key={extra.title} delay={i * 0.05}>
                <SpotlightCard className="group h-full p-6">
                  <Icon
                    className="size-6 text-brand transition-transform duration-500 group-hover:scale-125"
                    aria-hidden
                  />
                  <h3 className="mt-4 text-lg font-medium">{extra.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{extra.body}</p>
                </SpotlightCard>
              </Reveal>
            );
          })}
        </div>
      </section>

      <CtaBand
        title="Ready to meet your baseline?"
        lead="Open the app and explore every screen with Demo Mode before you log a single day."
      />
    </>
  );
}
