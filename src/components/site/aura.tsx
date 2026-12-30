import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

export const AURAS = [
  { id: "violet", label: "Violet", hint: "Indigo, periwinkle and magenta" },
  { id: "prism", label: "Prism", hint: "Rose, cobalt and amber glass" },
  { id: "ember", label: "Ember", hint: "Amber spotlight with rose edges" },
  { id: "tidal", label: "Tidal", hint: "Jade, mint and sea blue" },
  { id: "blush", label: "Blush", hint: "Soft pink, peach and lilac" },
] as const;

export type AuraId = (typeof AURAS)[number]["id"];

const STORAGE_KEY = "aurollis-info:aura";

const AuraContext = createContext<{ aura: AuraId; setAura: (aura: AuraId) => void }>({
  aura: "violet",
  setAura: () => {},
});

function isAura(value: string | null): value is AuraId {
  return AURAS.some((a) => a.id === value);
}

export function AuraProvider({ children }: { children: ReactNode }) {
  const [aura, setAuraState] = useState<AuraId>("violet");

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (isAura(stored)) setAuraState(stored);
  }, []);

  useEffect(() => {
    document.documentElement.dataset["aura"] = aura;
  }, [aura]);

  const setAura = useCallback((next: AuraId) => {
    setAuraState(next);
    window.localStorage.setItem(STORAGE_KEY, next);
  }, []);

  return <AuraContext.Provider value={{ aura, setAura }}>{children}</AuraContext.Provider>;
}

export function useAura() {
  return useContext(AuraContext);
}
