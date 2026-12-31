import { createFileRoute } from "@tanstack/react-router";
import { Check, EyeOff, HardDrive, Lock, Mic, PhoneCall, X } from "lucide-react";
import { motion } from "motion/react";

import { CtaBand } from "@/components/site/CtaBand";
import { Reveal, SectionHeading } from "@/components/site/Reveal";
import { ScrollEnter } from "@/components/site/ScrollEnter";
import { SpotlightCard } from "@/components/site/SpotlightCard";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const TITLE = "Safety & privacy — what Aurollis does and does not do";
const DESCRIPTION =
  "Aurollis is not a diagnosis tool. Read how it words uncertainty, where your data is kept, how voice features work and the honest limits of Smart Aid.";

export const Route = createFileRoute("/safety")({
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
  component: SafetyPage,
});

const DOES = [
  "Compares your recent days with your own history.",
  "Tells you which signals changed and by how much.",
  "States clearly what the measurements cannot explain.",
  "Suggests gentle, everyday next steps.",
  "Says when to consider a healthcare professional or a trusted adult.",
];

const DOES_NOT = [
  "Diagnose, or name a disease or condition.",
  "Prescribe medication or treatment.",
  "Claim certainty: “pattern strength” is not medical confidence.",
  "Invent readings. Missing data is shown as missing.",
  "Replace emergency services.",
];

const PRIVACY = [
  {
    icon: HardDrive,
    title: "Starts on your device",
    body: "Without an account, your measurements, BMI history and Smart Aid reports are kept in this browser on your device.",
  },
  {
    icon: Lock,
    title: "Sync only if you choose",
    body: "Creating an account is optional. It syncs your records across your devices, and the account screen lets you delete them.",
  },
  {
    icon: Mic,
    title: "Voice, explained",
    body: "Voice SOS listens on your device and is off until you switch it on. Hands-free listening and spoken questions send short recordings of speech to be turned into text so the assistant can answer.",
  },
  {
    icon: EyeOff,
    title: "Sample data is labelled",
    body: "Anything created by Demo Mode is marked as simulated, so it is never mistaken for your real history.",
  },
];

const FAQ = [
  {
    q: "Is Aurollis a medical device?",
    a: "No. Aurollis is a wellbeing prototype that highlights changes from your own usual pattern. It does not diagnose, treat or prevent any condition.",
  },
  {
    q: "What does “pattern strength” mean?",
    a: "It is a 0 to 100 number describing how far, taken together, your signals have moved from your own baseline in the worrying direction. It describes the signal, not the likelihood of any illness.",
  },
  {
    q: "Why compare me with myself instead of healthy targets?",
    a: "Because normal differs from person to person. Someone who always sleeps six and a half hours is not in the same position as someone who usually sleeps eight and suddenly drops to six and a half.",
  },
  {
    q: "How much data does it need?",
    a: "About a week of history before it will say anything about your pattern, and it gets steadier as it approaches 28 days of baseline. Until then it tells you it is still learning.",
  },
  {
    q: "What happens when I activate Emergency Mode?",
    a: "It saves your location, if you allow it, and a health summary as an emergency record for the responder console. Calling, messaging and sharing always ask for your confirmation first. Automatic routing to emergency departments is not confirmed, so call your local emergency number when someone is in danger.",
  },
  {
    q: "Does it work with a smartwatch?",
    a: "Not yet. A Smart Aid Watch is planned; the watch SOS in the app today is a simulation for testing, and no hardware is connected.",
  },
  {
    q: "Can the AI assistant make up my numbers?",
    a: "It is given your real baseline and recent changes as structured data and is instructed to answer only from them. If something has not been logged, it says the data is unavailable.",
  },
];

function SafetyPage() {
  return (
    <>
      <section className="mx-auto max-w-6xl px-5 pt-36 text-center sm:px-8 sm:pt-44">
        <p className="eyebrow">Safety &amp; privacy</p>
        <motion.h1
          initial={{ opacity: 0, y: 24, filter: "blur(10px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto mt-5 max-w-3xl text-5xl font-medium leading-[1.05] sm:text-6xl"
        >
          Honest about <span className="text-aura">what it knows</span>
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.7 }}
          className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground"
        >
          &ldquo;This pattern can have many possible explanations. It does not indicate a
          diagnosis.&rdquo; That sentence appears in the app, and it shapes everything Aurollis
          says.
        </motion.p>
      </section>

      <section className="mx-auto grid max-w-6xl gap-4 px-5 pt-20 sm:px-8 md:grid-cols-2">
        {[
          {
            title: "What Aurollis does",
            items: DOES,
            Icon: Check,
            tone: "text-status-normal",
            chip: "bg-status-normal-soft",
          },
          {
            title: "What it never does",
            items: DOES_NOT,
            Icon: X,
            tone: "text-status-important",
            chip: "bg-status-important-soft",
          },
        ].map((column, c) => (
          <ScrollEnter key={column.title} from={c === 0 ? "left" : "right"}>
            <SpotlightCard tilt={3} className="h-full p-7 sm:p-9">
              <h2 className="text-2xl font-medium">{column.title}</h2>
              <ul className="mt-6 space-y-4">
                {column.items.map((item, i) => (
                  <motion.li
                    key={item}
                    initial={{ opacity: 0, x: -14 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.15 + i * 0.07, duration: 0.45 }}
                    className="flex gap-3.5 text-base leading-relaxed"
                  >
                    <span
                      className={`mt-0.5 grid size-6 shrink-0 place-items-center rounded-full ${column.chip} ${column.tone}`}
                    >
                      <column.Icon className="size-3.5" aria-hidden />
                    </span>
                    {item}
                  </motion.li>
                ))}
              </ul>
            </SpotlightCard>
          </ScrollEnter>
        ))}
      </section>

      <section className="mx-auto max-w-6xl px-5 pt-28 sm:px-8">
        <SectionHeading eyebrow="Your data" title="Private by default" />
        <div className="mt-12 grid gap-4 sm:grid-cols-2">
          {PRIVACY.map((item, i) => {
            const Icon = item.icon;
            return (
              <ScrollEnter
                key={item.title}
                from={i % 2 === 0 ? "left" : "right"}
                distance={70}
                rotate={9}
              >
                <SpotlightCard className="group h-full p-6 sm:p-7">
                  <span className="grid size-11 place-items-center rounded-2xl bg-brand-soft text-brand transition-transform duration-500 group-hover:scale-110">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <h3 className="mt-5 text-xl font-medium">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.body}</p>
                </SpotlightCard>
              </ScrollEnter>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pt-28 sm:px-8">
        <Reveal>
          <div className="glass-panel grid gap-6 bg-status-important-soft p-7 sm:p-10 md:grid-cols-[auto_1fr] md:items-center">
            <span className="relative grid size-16 place-items-center">
              <span className="absolute inset-0 animate-[pulse-ring_2.4s_ease-out_infinite] rounded-full bg-status-important" />
              <span className="relative grid size-16 place-items-center rounded-full bg-status-important text-primary-foreground">
                <PhoneCall className="size-7" aria-hidden />
              </span>
            </span>
            <div>
              <h2 className="text-2xl font-medium sm:text-3xl">In an emergency, call first</h2>
              <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">
                Smart Aid gives calm guidance and keeps a record, but it never replaces emergency
                services. If someone is in danger, call your local emergency number directly. If you
                feel unwell, speak with a healthcare professional or a trusted adult regardless of
                what the app shows.
              </p>
            </div>
          </div>
        </Reveal>
      </section>

      <section className="mx-auto max-w-3xl px-5 pt-28 sm:px-8">
        <SectionHeading eyebrow="Questions" title="Good things to ask" />
        <Reveal className="mt-10">
          <Accordion type="single" collapsible className="glass-panel px-6 py-2 sm:px-8">
            {FAQ.map((item) => (
              <AccordionItem key={item.q} value={item.q}>
                <AccordionTrigger className="py-5 text-left font-display text-base font-medium sm:text-lg">
                  {item.q}
                </AccordionTrigger>
                <AccordionContent className="text-base leading-relaxed text-muted-foreground">
                  {item.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Reveal>
      </section>

      <CtaBand
        title="Clear, careful and on your side."
        lead="Open Aurollis and see how it talks about your health: plainly, and without overclaiming."
      />
    </>
  );
}
