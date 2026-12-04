import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function ago(ms: number, now = Date.now()): string {
  const s = Math.max(0, Math.round((now - ms) / 1000));
  if (s < 60) return "just now";
  const m = Math.round(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 36) return `${h}h ago`;
  const d = Math.round(h / 24);
  return `${d}d ago`;
}

export function uid(): string {
  return crypto.randomUUID().slice(0, 8);
}

export const ACCOUNTS = [
  { id: "goblinprotein", label: "@goblinprotein" },
  { id: "tjkaizen", label: "@tjkaizen" },
  { id: "client", label: "TriggerGoblin client" },
] as const;
