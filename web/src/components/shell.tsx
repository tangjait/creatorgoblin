import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import {
  CalendarRange,
  ChartNoAxesCombined,
  House,
  Layers,
  Lightbulb,
  Menu,
  MessagesSquare,
  Moon,
  Search,
  Sparkles,
  Sun,
  TrendingUp,
  Waypoints,
  type LucideIcon,
} from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui";
import { cn } from "@/lib/utils";

const ITEMS: { to: string; label: string; icon: LucideIcon; end?: boolean }[] = [
  { to: "/", label: "Status", icon: House, end: true },
  { to: "/workflows", label: "Workflows", icon: Waypoints },
  { to: "/research", label: "Research", icon: Search },
  { to: "/strategy", label: "Strategy", icon: CalendarRange },
  { to: "/analytics", label: "Analytics", icon: ChartNoAxesCombined },
  { to: "/trends", label: "Trends", icon: TrendingUp },
  { to: "/formats", label: "Formats", icon: Layers },
  { to: "/skills", label: "Skills", icon: Sparkles },
  { to: "/tips", label: "Tips", icon: Lightbulb },
  { to: "/chat", label: "GoblinChat", icon: MessagesSquare },
];

function applyTheme(mode: "dark" | "light") {
  document.documentElement.classList.toggle("light", mode === "light");
  document.documentElement.style.colorScheme = mode;
  localStorage.setItem("theme", mode);
  const frame = document.querySelector("iframe");
  if (frame instanceof HTMLIFrameElement && frame.contentDocument) {
    frame.contentDocument.documentElement.dataset.theme = mode;
  }
}

function NavItems({ onPick }: { onPick?: () => void }) {
  const reduce = useReducedMotion();
  return (
    <nav className="flex flex-col gap-0.5" aria-label="Studio">
      {ITEMS.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          onClick={onPick}
          className={({ isActive }) =>
            cn("relative flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium text-[var(--mut)]", isActive && "text-[var(--ink)]")
          }
        >
          {({ isActive }) => (
            <>
              {isActive && !reduce ? (
                <motion.span
                  layoutId="nav-pill"
                  className="absolute inset-0 rounded-xl bg-[var(--navon)]"
                  transition={{ type: "spring", stiffness: 520, damping: 42, mass: 0.7 }}
                />
              ) : null}
              {isActive && reduce ? <span className="absolute inset-0 rounded-xl bg-[var(--navon)]" /> : null}
              <item.icon className="relative" size={18} strokeWidth={1.75} />
              <span className="relative">{item.label}</span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}

function Mark() {
  return (
    <svg viewBox="0 0 32 32" className="h-7 w-7 text-[var(--glow)]" aria-hidden="true">
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M10.2 14.2 8.4 8.2c-.45-1.35.85-2.45 2-1.65L13.6 8.8A7.6 7.6 0 0 1 16 8.2c.8 0 1.6.2 2.4.6l3.2-2.25c1.15-.8 2.45.3 2 1.65l-1.8 6A3.4 3.4 0 0 1 23.6 17c0 3.1-3.2 5.7-7.6 7.4-4.4-1.7-7.6-4.3-7.6-7.4 0-1.15.55-2.15 1.4-2.75.1 0 .1-.05.4-.05zM12.15 16.35a1.45 1.45 0 1 0 .02-.02zm7.55 0a1.45 1.45 0 1 0 .02-.02zM12.3 20.15c1 1.55 6.4 1.55 7.4 0-1.05.7-6.35.7-7.4 0z"
      />
    </svg>
  );
}

export function Shell() {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"dark" | "light">("dark");
  const location = useLocation();
  const chat = location.pathname.startsWith("/chat");

  useEffect(() => {
    const saved = localStorage.getItem("theme") === "light" ? "light" : "dark";
    setMode(saved);
    applyTheme(saved);
  }, []);

  function flip() {
    const next = mode === "dark" ? "light" : "dark";
    setMode(next);
    applyTheme(next);
  }

  const brand = (
    <div className="flex items-center gap-3 px-3">
      <Mark />
      <div className="min-w-0">
        <div className="mark-sheen text-[15px] font-semibold tracking-tight">creatorgoblin</div>
        <div className="truncate text-[12px] text-[var(--mut)]">TriggerGoblin studio</div>
      </div>
    </div>
  );

  return (
    <div className="flex h-full min-h-0">
      <a href="#studio-main" className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-[var(--glow)] focus:px-3 focus:py-2 focus:text-[var(--onpri)]">
        Skip to content
      </a>
      <aside className="hidden w-[var(--sidebar)] shrink-0 flex-col border-r border-[var(--line)] md:flex">
        <div className="flex h-[var(--top)] items-center">{brand}</div>
        <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-3">
          <p className="px-3 pb-2 pt-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--mut)]">Studio</p>
          <NavItems />
        </div>
        <div className="border-t border-[var(--line)] p-3">
          <button type="button" onClick={flip} className="flex h-11 w-full items-center gap-3 rounded-xl px-3 text-sm text-[var(--mut)] hover:bg-[var(--navon)] hover:text-[var(--ink)]">
            {mode === "dark" ? <Sun size={18} /> : <Moon size={18} />}
            {mode === "dark" ? "Light paper" : "Dark paper"}
          </button>
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-[var(--top)] shrink-0 items-center justify-between gap-3 border-b border-[var(--line)] px-4 md:px-6">
          <div className="flex items-center gap-2 md:hidden">
            <button type="button" className="grid h-10 w-10 place-items-center rounded-xl hover:bg-[var(--navon)]" aria-label="Open navigation" onClick={() => setOpen(true)}>
              <Menu size={18} />
            </button>
            <span className="text-sm font-semibold">creatorgoblin</span>
          </div>
          <p className="hidden text-sm text-[var(--mut)] md:block">
            @goblinprotein · @tjkaizen · TriggerGoblin
          </p>
          <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[var(--mut)]">TJ</p>
        </header>
        <main id="studio-main" className={cn("min-h-0 flex-1", chat ? "overflow-hidden" : "overflow-y-auto")} style={{ scrollbarGutter: "stable" }}>
          <div className={cn("mx-auto h-full w-full max-w-[1120px]", chat ? "flex flex-col p-3 md:p-4" : "px-4 py-6 md:px-8 md:py-8")}>
            <Outlet />
          </div>
        </main>
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent title="Studio">
          <NavItems onPick={() => setOpen(false)} />
        </DialogContent>
      </Dialog>
    </div>
  );
}
