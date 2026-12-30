import { ArrowUpRight } from "lucide-react";
import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";

import bgAsset from "@/assets/midnight-current.webp.asset.json";
import { APP_URL } from "@/lib/site-content";

import { LogoMark } from "./Logo";
import { Reveal } from "./Reveal";

export function CtaBand({ title, lead }: { title: string; lead: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-12%", "12%"]);

  return (
    <section className="mx-auto mt-28 max-w-6xl px-5 sm:px-8">
      <Reveal>
        <div ref={ref} className="glass-panel relative overflow-hidden px-6 py-16 text-center sm:px-12 sm:py-24">
          <motion.img
            src={bgAsset.url}
            alt=""
            loading="lazy"
            style={{ y }}
            className="absolute inset-0 -z-10 h-[124%] w-full object-cover opacity-70"
          />
          <div className="absolute inset-0 -z-10 bg-linear-to-t from-background via-background/40 to-transparent" />
          <LogoMark spin className="mx-auto h-16 w-16" />
          <h2 className="mx-auto mt-8 max-w-2xl text-3xl font-medium leading-[1.1] sm:text-5xl">{title}</h2>
          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">{lead}</p>
          <a
            href={APP_URL}
            target="_blank"
            rel="noreferrer"
            className="group mt-9 inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 text-base font-semibold text-primary-foreground transition-transform hover:scale-[1.04] active:scale-95"
          >
            Open Aurollis
            <ArrowUpRight className="size-5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
          </a>
          <p className="mt-4 text-xs text-muted-foreground">Demo Mode shows it working before you log anything.</p>
        </div>
      </Reveal>
    </section>
  );
}
