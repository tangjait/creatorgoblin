import type { ComponentProps, ReactNode } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import * as LabelPrimitive from "@radix-ui/react-label";
import { Slot } from "@radix-ui/react-slot";
import * as SwitchPrimitive from "@radix-ui/react-switch";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import { cva, type VariantProps } from "class-variance-authority";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[10px] text-sm font-semibold transition-[transform,background-color,filter] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] motion-reduce:active:scale-100 h-10 px-3.5",
  {
    variants: {
      variant: {
        default: "bg-[var(--glow)] text-[var(--onpri)] hover:brightness-105",
        ghost: "bg-transparent text-[var(--ink)] hover:bg-[var(--navon)]",
        quiet: "bg-[var(--field)] text-[var(--ink)] border border-[var(--line)] hover:bg-[var(--navon)]",
      },
      size: {
        default: "h-10 px-3.5",
        sm: "h-9 px-3 text-[13px]",
        icon: "h-10 w-10 px-0",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

export function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "button";
  return <Comp className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}

export function Input(props: ComponentProps<"input">) {
  return (
    <input
      {...props}
      className={cn(
        "h-10 w-full rounded-[10px] border border-[var(--line)] bg-[var(--field)] px-3 text-sm text-[var(--ink)] placeholder:text-[var(--mut)]",
        props.className,
      )}
    />
  );
}

export function Textarea(props: ComponentProps<"textarea">) {
  return (
    <textarea
      {...props}
      className={cn(
        "min-h-24 w-full resize-y rounded-[10px] border border-[var(--line)] bg-[var(--field)] px-3 py-2.5 text-sm leading-6 text-[var(--ink)] placeholder:text-[var(--mut)]",
        props.className,
      )}
    />
  );
}

export function Label(props: ComponentProps<typeof LabelPrimitive.Root>) {
  return <LabelPrimitive.Root {...props} className={cn("text-[12px] font-semibold tracking-wide text-[var(--mut)] uppercase", props.className)} />;
}

export function Badge({ className, tone = "quiet", ...props }: ComponentProps<"span"> & { tone?: "quiet" | "sample" | "live" }) {
  return (
    <span
      {...props}
      className={cn(
        "inline-flex h-6 items-center rounded-full px-2 text-[11px] font-semibold tracking-wide uppercase",
        tone === "sample" && "bg-[#3a2a12] text-[#f0c36a]",
        tone === "live" && "bg-[var(--navon)] text-[var(--glow)]",
        tone === "quiet" && "bg-[var(--navon)] text-[var(--mut)]",
        className,
      )}
    />
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-[10px] bg-[var(--navon)] motion-reduce:animate-none", className)} />;
}

export function Switch(props: ComponentProps<typeof SwitchPrimitive.Root>) {
  return (
    <SwitchPrimitive.Root
      {...props}
      className={cn(
        "relative h-[26px] w-11 shrink-0 rounded-full bg-[var(--line)] transition-colors data-[state=checked]:bg-[var(--glow)]",
        props.className,
      )}
    >
      <SwitchPrimitive.Thumb className="block h-5 w-5 translate-x-0.5 rounded-full bg-[var(--panel)] transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] data-[state=checked]:translate-x-[22px] data-[state=checked]:bg-[var(--onpri)]" />
    </SwitchPrimitive.Root>
  );
}

export const Tabs = TabsPrimitive.Root;
export const TabsList = ({ className, ...props }: ComponentProps<typeof TabsPrimitive.List>) => (
  <TabsPrimitive.List {...props} className={cn("flex gap-1 overflow-x-auto rounded-[12px] bg-[var(--field)] p-1", className)} />
);
export const TabsTrigger = ({ className, ...props }: ComponentProps<typeof TabsPrimitive.Trigger>) => (
  <TabsPrimitive.Trigger
    {...props}
    className={cn(
      "h-9 shrink-0 rounded-[8px] px-3 text-sm font-semibold text-[var(--mut)] transition-colors data-[state=active]:bg-[var(--panel)] data-[state=active]:text-[var(--ink)]",
      className,
    )}
  />
);

export function TooltipProvider({ children }: { children: ReactNode }) {
  return (
    <TooltipPrimitive.Provider delayDuration={400} skipDelayDuration={200}>
      {children}
    </TooltipPrimitive.Provider>
  );
}
export function Tooltip({ children, label }: { children: ReactNode; label: string }) {
  return (
    <TooltipPrimitive.Root>
      <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
      <TooltipPrimitive.Portal>
        <TooltipPrimitive.Content
          sideOffset={8}
          className="z-50 max-w-xs rounded-[10px] border border-[var(--line)] bg-[var(--panel)] px-3 py-2 text-[13px] text-[var(--ink)] shadow-none"
        >
          {label}
        </TooltipPrimitive.Content>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  );
}

export function Dialog({ children, open, onOpenChange }: { children: ReactNode; open: boolean; onOpenChange: (open: boolean) => void }) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      {children}
    </DialogPrimitive.Root>
  );
}
export const DialogTrigger = DialogPrimitive.Trigger;
export function DialogContent({ title, children }: { title: string; children: ReactNode }) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-40 bg-black/50" />
      <DialogPrimitive.Content className="fixed left-1/2 top-1/2 z-50 w-[min(440px,calc(100vw-32px))] -translate-x-1/2 -translate-y-1/2 rounded-[14px] border border-[var(--line)] bg-[var(--panel)] p-5 text-[var(--ink)]">
        <div className="mb-4 flex items-start justify-between gap-4">
          <DialogPrimitive.Title className="display text-2xl leading-none">{title}</DialogPrimitive.Title>
          <DialogPrimitive.Close className="grid h-9 w-9 place-items-center rounded-[8px] text-[var(--mut)] hover:bg-[var(--navon)]" aria-label="Close">
            <X size={16} />
          </DialogPrimitive.Close>
        </div>
        {children}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}
