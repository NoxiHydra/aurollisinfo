import { createFileRoute } from "@tanstack/react-router";
import { ChevronDown } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

import { CtaBand } from "@/components/site/CtaBand";
import { Reveal, SectionHeading } from "@/components/site/Reveal";
import { SpotlightCard } from "@/components/site/SpotlightCard";
import { StateChip, WATCH_FEATURES, WatchJourney } from "@/components/site/WatchJourney";
import { WatchSosDemo } from "@/components/site/WatchSosDemo";
import { cn } from "@/lib/utils";

const TITLE = "Smart Aid Watch — SOS from your wrist | Aurollis";
const DESCRIPTION =
  "Scroll inside the Smart Aid Watch concept: a wrist SOS that opens Aurollis Emergency Mode. See what already works in the app and what is still planned.";

export const Route = createFileRoute("/watch")({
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
  component: WatchPage,
});

const FAQ = [
  {
    q: "Can I get the watch today?",
    a: "No. The Smart Aid Watch is future hardware and no watch is connected to Aurollis yet. What exists today is the app side: a simulated watch button in Smart Aid that behaves the way a real watch SOS will.",
  },
  {
    q: "What happens when a watch SOS arrives?",
    a: "Aurollis switches to Emergency Mode, the same flow as pressing the emergency button in the app. It saves your location and a short health summary, shows calm first-response guidance and offers to call emergency services or message your trusted contact.",
  },
  {
    q: "Does it call emergency services by itself?",
    a: "No. Aurollis does not contact emergency services for you. It prepares the information and you confirm every action.",
  },
  {
    q: "Does the watch measure my heart rate or sleep?",
    a: "Not yet. Live health data from a wearable is not available. For now you log sleep, steps, water and resting heart rate in the app.",
  },
];

function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="mx-auto grid max-w-3xl gap-3">
      {FAQ.map((item, i) => {
        const on = open === i;
        return (
          <div key={item.q} className="glass-panel overflow-hidden">
            <h3>
              <button
                type="button"
                aria-expanded={on}
                onClick={() => setOpen(on ? null : i)}
                className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-6 py-5 text-left font-display text-lg font-medium outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
              >
                {item.q}
                <ChevronDown className={cn("size-5 shrink-0 text-muted-foreground transition-transform duration-300", on && "rotate-180")} aria-hidden />
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {on ? (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                >
                  <p className="px-6 pb-6 text-base leading-relaxed text-muted-foreground">{item.a}</p>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}

function WatchPage() {
  return (
    <>
      <WatchJourney />

      <section className="mx-auto max-w-6xl px-5 pt-24 sm:px-8">
        <SectionHeading
          eyebrow="Everything in one place"
          title="What the watch does, and what is still coming"
          lead="An honest list. Green means it already works in the app with the simulated watch; amber means it is planned."
        />
        <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {WATCH_FEATURES.map((feature, i) => {
            const Icon = feature.icon;
            return (
              <Reveal key={feature.title} delay={i * 0.06} className={cn(i === 0 && "lg:col-span-2")}>
                <SpotlightCard className="group h-full p-6 sm:p-7">
                  <span className="grid size-11 place-items-center rounded-2xl bg-brand-soft text-brand transition-transform duration-500 group-hover:rotate-[-8deg] group-hover:scale-110">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <h3 className="mt-5 text-xl font-medium">{feature.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{feature.body}</p>
                  <StateChip state={feature.state} className="mt-5" />
                </SpotlightCard>
              </Reveal>
            );
          })}
        </div>
      </section>

      <section id="sos" className="mx-auto max-w-6xl scroll-mt-28 px-5 pt-28 sm:px-8">
        <SectionHeading
          eyebrow="Try it yourself"
          title="Hold the button. See the SOS travel."
          lead="This mirrors the simulated watch SOS inside the app, step by step."
        />
        <Reveal className="mt-12">
          <WatchSosDemo />
        </Reveal>
      </section>

      <section className="mx-auto max-w-6xl px-5 pt-28 sm:px-8">
        <SectionHeading eyebrow="Good to know" title="Straight answers about the watch" />
        <Reveal className="mt-12">
          <Faq />
        </Reveal>
      </section>

      <CtaBand
        title="Try the watch SOS inside the app."
        lead="Open Aurollis, go to Smart Aid and press Simulate watch SOS to see Emergency Mode for yourself."
      />
    </>
  );
}
