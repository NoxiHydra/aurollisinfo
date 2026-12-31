import { TAGLINE } from "@/lib/site-content";
import { cn } from "@/lib/utils";

export function LogoMark({ className, spin = false }: { className?: string; spin?: boolean }) {
  return (
    <img
      src="/images/aurollis-mark.png"
      alt=""
      width={320}
      height={320}
      draggable={false}
      className={cn("aspect-square select-none object-contain [:root:not(.dark)_&]:brightness-75 [:root:not(.dark)_&]:saturate-150", spin && "animate-[spin-slow_28s_linear_infinite]", className)}
    />
  );
}

export function Logo({ showTagline = false, className }: { showTagline?: boolean; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark className="h-9 w-9" />
      <span className="flex flex-col">
        <span className="wordmark text-[2rem]">aurollis</span>
        {showTagline ? (
          <span className="-mt-1 text-[9px] font-medium uppercase tracking-[0.22em] text-muted-foreground">
            {TAGLINE}
          </span>
        ) : null}
      </span>
    </span>
  );
}
