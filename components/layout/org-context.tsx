"use client";

import {
  createContext,
  useContext,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  DEFAULT_ORG_PROFILE,
  ORG_PRESETS,
  type OrgProfile,
} from "@/lib/org-config";
import {
  safeGetStorageItem,
  safeParseJson,
  safeSetStorageItem,
} from "@/lib/storage";

const STORAGE_KEY = "yayasan_org_profile";

let cachedRaw: string | null = null;
let cachedOrg: OrgProfile = DEFAULT_ORG_PROFILE;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (typeof window !== "undefined") {
    window.addEventListener("storage", listener);
  }
  return () => {
    listeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", listener);
    }
  };
}

function getSnapshot(): OrgProfile {
  if (typeof window === "undefined") return DEFAULT_ORG_PROFILE;
  const raw = safeGetStorageItem(STORAGE_KEY);
  if (raw === cachedRaw) return cachedOrg;
  cachedRaw = raw;
  if (!raw) {
    cachedOrg = DEFAULT_ORG_PROFILE;
    return cachedOrg;
  }
  const parsed = safeParseJson<Partial<OrgProfile>>(raw);
  if (parsed?.nama && parsed?.singkatan) {
    cachedOrg = { ...DEFAULT_ORG_PROFILE, ...parsed };
    return cachedOrg;
  }
  cachedOrg = DEFAULT_ORG_PROFILE;
  return cachedOrg;
}

function getServerSnapshot(): OrgProfile {
  return DEFAULT_ORG_PROFILE;
}

function writeOrg(next: OrgProfile) {
  const serialized = JSON.stringify(next);
  cachedRaw = serialized;
  cachedOrg = next;
  safeSetStorageItem(STORAGE_KEY, serialized);
  listeners.forEach((listener) => listener());
}

type OrgContextValue = {
  org: OrgProfile;
  setOrg: (next: OrgProfile) => void;
  selectPreset: (presetId: string) => void;
  presets: OrgProfile[];
};

const OrgContext = createContext<OrgContextValue | null>(null);

export function OrgProvider({ children }: { children: ReactNode }) {
  const org = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const selectPreset = (presetId: string) => {
    const found = ORG_PRESETS.find((item) => item.id === presetId);
    if (found) writeOrg(found);
  };

  return (
    <OrgContext.Provider
      value={{ org, setOrg: writeOrg, selectPreset, presets: ORG_PRESETS }}
    >
      {children}
    </OrgContext.Provider>
  );
}

export function useOrg(): OrgContextValue {
  const ctx = useContext(OrgContext);
  if (!ctx) {
    return {
      org: DEFAULT_ORG_PROFILE,
      setOrg: () => undefined,
      selectPreset: () => undefined,
      presets: ORG_PRESETS,
    };
  }
  return ctx;
}
