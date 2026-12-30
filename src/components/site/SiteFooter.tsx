import { Link } from "@tanstack/react-router";

import { APP_URL, NAV_LINKS } from "@/lib/site-content";

import { AuraSwitcher } from "./AuraSwitcher";
import { Logo } from "./Logo";

export function SiteFooter() {
  return (
    <footer className="relative mt-24 border-t border-border">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo showTagline />
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-muted-foreground">
            Aurollis learns your personal health baseline, notices meaningful changes, explains what changed and
            suggests safe next steps. It never diagnoses.
          </p>
        </div>
        <nav aria-label="Footer" className="flex flex-col gap-3 text-sm">
          <p className="eyebrow mb-1">Explore</p>
          {NAV_LINKS.map((link) => (
            <Link key={link.to} to={link.to} className="w-fit text-muted-foreground transition-colors hover:text-foreground">
              {link.label}
            </Link>
          ))}
          <a href={APP_URL} target="_blank" rel="noreferrer" className="w-fit text-muted-foreground transition-colors hover:text-foreground">
            Open the app
          </a>
        </nav>
        <div>
          <p className="eyebrow mb-4">Pick an aura</p>
          <AuraSwitcher compact />
        </div>
      </div>
      <div className="border-t border-border">
        <p className="mx-auto max-w-6xl px-5 py-6 text-xs leading-relaxed text-muted-foreground sm:px-8">
          Aurollis is a wellbeing prototype, not a medical device. It does not diagnose, treat or prevent any condition.
          In an emergency, call your local emergency number.
        </p>
      </div>
    </footer>
  );
}
