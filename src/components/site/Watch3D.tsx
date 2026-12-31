import type { MotionValue } from "motion/react";
import { Component, Suspense, lazy, useEffect, useState, type ReactNode } from "react";

import { cn } from "@/lib/utils";

const WatchScene3D = lazy(() => import("./WatchScene3D"));

type WatchVariant = "story" | "teaser" | "still";

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  override componentDidCatch(error: unknown) {
    console.error("[v0] Watch 3D scene failed, showing the flat fallback.", error);
  }

  override render() {
    return this.state.failed ? null : this.props.children;
  }
}

function supportsWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

/**
 * Client-only 3D watch. Renders `fallback` until the WebGL scene is mounted and ready,
 * and permanently if WebGL is unavailable or the scene throws.
 */
export function Watch3D({
  variant,
  progress,
  paused = false,
  className,
  fallback,
}: {
  variant: WatchVariant;
  progress?: MotionValue<number> | undefined;
  paused?: boolean;
  className?: string;
  fallback?: ReactNode;
}) {
  const [canRender, setCanRender] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setCanRender(supportsWebGL());
  }, []);

  return (
    <div className={cn("pointer-events-none relative", className)}>
      {canRender ? (
        <SceneBoundary>
          <Suspense fallback={null}>
            <WatchScene3D
              variant={variant}
              progress={progress}
              paused={paused}
              onReady={() => setReady(true)}
            />
          </Suspense>
        </SceneBoundary>
      ) : null}
      {fallback ? (
        <div
          className={cn(
            "absolute inset-0 grid place-items-center transition-opacity duration-700",
            ready ? "opacity-0" : "opacity-100",
          )}
        >
          {fallback}
        </div>
      ) : null}
    </div>
  );
}
