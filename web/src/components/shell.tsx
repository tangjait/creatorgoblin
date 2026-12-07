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
import { GoblinMark } from "@/components/goblin-mark";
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
          onClick={(e) => {
            onPick?.();
            // A mouse click leaves the link focused; only keyboard focus should keep the rail open.
            if (e.detail > 0) e.currentTarget.blur();
          }}
          className={({ isActive }) =>
            cn("group relative flex h-11 items-center text-sm font-medium text-[var(--mut)]", isActive && "is-active text-[var(--ink)]")
          }
        >
          {({ isActive }) => (
            <>
              <span className="rail-hit relative grid size-11 shrink-0 place-items-center">
                {isActive && !reduce ? (
                  <motion.span
                    layoutId="nav-dot"
                    className="absolute inset-0 rounded-full bg-[var(--navon)]"
                    transition={{ type: "spring", stiffness: 520, damping: 42, mass: 0.7 }}
                  />
                ) : null}
                {isActive && reduce ? <span className="absolute inset-0 rounded-full bg-[var(--navon)]" /> : null}
                <item.icon className="relative shrink-0" size={18} strokeWidth={1.75} />
              </span>
              <span className="rail-label relative whitespace-nowrap">{item.label}</span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}

function Mark() {
  return <GoblinMark className="h-7 w-7 text-[var(--glow)]" />;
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
    <div className="flex items-center">
      <span className="rail-hit relative grid size-11 shrink-0 place-items-center">
        <Mark />
      </span>
      <div className="rail-label min-w-0">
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
      <div className="studio-rail-slot hidden md:block">
        <aside className="studio-rail">
          <div className="flex h-[var(--top)] items-center">{brand}</div>
          <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden pb-3">
            <p className="rail-label rail-section pb-2 pt-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--mut)]">Studio</p>
            <NavItems />
          </div>
          <div className="border-t border-[var(--line)] py-3">
            <button
            type="button"
            onClick={(e) => {
              flip();
              if (e.detail > 0) e.currentTarget.blur();
            }}
            className="flex h-11 w-full items-center text-sm text-[var(--mut)] hover:text-[var(--ink)]"
          >
              <span className="rail-hit relative grid size-11 shrink-0 place-items-center">
                {mode === "dark" ? <Sun size={18} className="relative shrink-0" /> : <Moon size={18} className="relative shrink-0" />}
              </span>
              <span className="rail-label whitespace-nowrap">{mode === "dark" ? "Light paper" : "Dark paper"}</span>
            </button>
          </div>
        </aside>
      </div>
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
