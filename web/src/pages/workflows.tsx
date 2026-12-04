import { useState } from "react";
import { flip, offset, shift, useFloating, useInteractions, useRole } from "@floating-ui/react";
import { PageHead, Sample, Stage, textOf } from "@/components/bits";
import { LOOP } from "@/lib/content";
import { useStore } from "@/lib/store";

export function WorkflowsPage() {
  const { docs, status } = useStore();
  const [selected, setSelected] = useState<string>(LOOP[0].id);
  const step = LOOP.find((s) => s.id === selected) ?? LOOP[0];
  const note = docs("workflows").find((d) => d.key === step.id);
  const { refs, floatingStyles, context } = useFloating({
    open: true,
    strategy: "fixed",
    placement: "right-start",
    middleware: [offset(16), flip(), shift({ padding: 16 })],
  });
  const role = useRole(context, { role: "dialog" });
  const { getFloatingProps, getReferenceProps } = useInteractions([role]);

  return (
    <Stage section="workflows">
      <PageHead
        kicker="Workflows"
        title="The ideas loop"
        lede="This is the operating loop, not a status report. Select a step. If an agent has posted a note for it, the note sits with the step and is marked when it is sample."
      />
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_280px]">
        <ol className="relative grid gap-2 border-l border-[var(--line)] pl-5">
          {LOOP.map((item, i) => {
            const on = item.id === step.id;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  ref={on ? refs.setReference : undefined}
                  {...(on ? getReferenceProps() : {})}
                  onClick={() => setSelected(item.id)}
                  className={on ? "traced w-full rounded-[12px] bg-[var(--panel)] px-4 py-3 text-left" : "w-full rounded-[12px] px-4 py-3 text-left hover:bg-[var(--navon)]"}
                  aria-current={on ? "step" : undefined}
                >
                  <span className="num text-[11px] uppercase tracking-wide text-[var(--mut)]">
                    {String(i + 1).padStart(2, "0")} · {item.who}
                  </span>
                  <span className="mt-1 block text-[15px] font-medium">{item.title}</span>
                </button>
              </li>
            );
          })}
        </ol>
        <aside
          ref={refs.setFloating}
          style={floatingStyles}
          {...getFloatingProps()}
          className="hidden w-[280px] rounded-[14px] border border-[var(--line)] bg-[var(--panel)] p-4 lg:block"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--glow)]">{step.who}</p>
          <h2 className="display mt-2 text-[26px] leading-none">{step.title}</h2>
          <p className="mt-3 text-sm leading-6 text-[var(--mut)]">{step.detail}</p>
          {status === "ready" && note ? (
            <div className="mt-4 border-t border-[var(--line)] pt-3">
              <div className="mb-1 flex items-center gap-2">
                <span className="text-[12px] font-semibold">{note.title || note.source || "Note"}</span>
                <Sample on={note.sample} />
              </div>
              <p className="whitespace-pre-wrap text-sm text-[var(--mut)]">{textOf(note.body)}</p>
            </div>
          ) : (
            <p className="mt-4 text-[12px] text-[var(--mut)]">No agent note on this step.</p>
          )}
        </aside>
        <div className="rounded-[14px] border border-[var(--line)] bg-[var(--panel)] p-4 lg:hidden">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--glow)]">{step.who}</p>
          <h2 className="display mt-2 text-[26px] leading-none">{step.title}</h2>
          <p className="mt-3 text-sm leading-6 text-[var(--mut)]">{step.detail}</p>
        </div>
      </div>
    </Stage>
  );
}
