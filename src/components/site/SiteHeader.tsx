import { Link, useLocation } from "@tanstack/react-router";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import { useEffect, useState } from "react";

import { APP_URL, NAV_LINKS } from "@/lib/site-content";
import { cn } from "@/lib/utils";

import { Logo } from "./Logo";
import { ThemeToggle } from "./theme";

export function SiteHeader() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <>
      <motion.div
        aria-hidden
        style={{ scaleX: progress, background: "var(--gradient-aura)" }}
        className="fixed inset-x-0 top-0 z-50 h-0.5 origin-left"
      />
      <header className="fixed inset-x-0 top-3 z-40 px-3 sm:top-4 sm:px-6">
        <motion.div
          initial={{ y: -40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="glass-panel mx-auto flex max-w-6xl items-center justify-between gap-4 rounded-full! bg-glass-strong py-2 pl-4 pr-2"
        >
          <Link to="/" aria-label="Aurollis — overview" className="shrink-0 rounded-full outline-hidden focus-visible:ring-2 focus-visible:ring-ring">
            <Logo />
          </Link>

          <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((link) => {
              const active = pathname === link.to;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={cn(
                    "relative whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium outline-hidden transition-colors focus-visible:ring-2 focus-visible:ring-ring",
                    active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {active ? (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 rounded-full bg-accent"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  ) : null}
                  <span className="relative">{link.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <a
              href={APP_URL}
              target="_blank"
              rel="noreferrer"
              className="group hidden items-center gap-1.5 whitespace-nowrap rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-transform hover:scale-[1.03] active:scale-95 sm:inline-flex"
            >
              Open Aurollis
              <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
            </a>
            <button
              type="button"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
              className="grid size-10 place-items-center rounded-full bg-accent text-foreground lg:hidden"
            >
              {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
            </button>
          </div>
        </motion.div>

        <AnimatePresence>
          {open ? (
            <motion.nav
              aria-label="Mobile"
              initial={{ opacity: 0, y: -12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.98 }}
              transition={{ duration: 0.25 }}
              className="glass-panel mx-auto mt-2 flex max-w-6xl flex-col gap-1 bg-glass-strong p-3 lg:hidden"
            >
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className={cn(
                    "rounded-2xl px-4 py-3 text-base font-medium",
                    pathname === link.to ? "bg-accent text-foreground" : "text-muted-foreground",
                  )}
                >
                  {link.label}
                </Link>
              ))}
              <a
                href={APP_URL}
                target="_blank"
                rel="noreferrer"
                className="mt-1 inline-flex items-center justify-center gap-1.5 rounded-2xl bg-primary px-4 py-3 text-base font-semibold text-primary-foreground"
              >
                Open Aurollis <ArrowUpRight className="size-4" aria-hidden />
              </a>
            </motion.nav>
          ) : null}
        </AnimatePresence>
      </header>
    </>
  );
}
