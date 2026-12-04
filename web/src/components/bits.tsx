import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Badge, Button, Skeleton } from "@/components/ui";
import { useStore } from "@/lib/store";

export function Stage({ section, fill, children }: { section: string; fill?: boolean; children: ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      data-section={section}
      className={fill ? "flex h-full min-h-0 flex-col" : undefined}
      initial={reduce ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reduce ? { duration: 0 } : { duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function PageHead({ kicker, title, lede }: { kicker: string; title: string; lede: string }) {
  return (
    <header className="mb-7 max-w-2xl">
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--glow)]">{kicker}</p>
      <h1 className="display mt-2 text-[34px] leading-[1.05] md:text-[42px]">{title}</h1>
      <p className="mt-3 text-[15px] leading-6 text-[var(--mut)]">{lede}</p>
    </header>
  );
}

export function Empty({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return (
    <div className="rounded-[14px] border border-dashed border-[var(--line)] px-5 py-8">
      <p className="display text-[26px] leading-none">{title}</p>
      <p className="mt-3 max-w-lg text-sm leading-6 text-[var(--mut)]">{body}</p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

export function Gate({ children }: { children: ReactNode }) {
  const { status, error, reload } = useStore();
  if (status === "loading") {
    return (
      <div className="grid gap-3" aria-busy="true" aria-live="polite">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-28" />
        <Skeleton className="h-28" />
      </div>
    );
  }
  if (status === "error") {
    return (
      <Empty
        title="The studio store did not load"
        body={error ?? "The request failed."}
        action={
          <Button type="button" onClick={reload}>
            Try again
          </Button>
        }
      />
    );
  }
  return children;
}

export function Sample({ on }: { on?: boolean }) {
  if (!on) return null;
  return <Badge tone="sample">Sample</Badge>;
}

export function textOf(body: unknown): string {
  if (typeof body === "string") return body;
  if (body == null) return "";
  return JSON.stringify(body, null, 2);
}
