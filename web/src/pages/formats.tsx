import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Empty, Gate, PageHead, Stage } from "@/components/bits";
import { Button, Input, Label, Textarea } from "@/components/ui";
import { AUDIT, FORMATS } from "@/lib/content";
import { useStore } from "@/lib/store";
import { ACCOUNTS, uid } from "@/lib/utils";

type Check = { id: string; label: string; pass: boolean | null; note: string };
type Piece = {
  id: string;
  title: string;
  account: string;
  formatId: string;
  hook: string;
  buildup: string;
  payoff: string;
  audit: Check[];
};

function read(body: unknown): Piece[] {
  const pieces = (body as { pieces?: Piece[] } | null)?.pieces;
  return Array.isArray(pieces) ? pieces : [];
}

function freshAudit(): Check[] {
  return AUDIT.map((item) => ({ id: item.id, label: item.label, pass: null, note: "" }));
}

export function FormatsPage() {
  return (
    <Stage section="formats">
      <PageHead
        kicker="Formats and scripts"
        title="Shape, then your words"
        lede="The library is structure: hook, build-up with mini-hooks, payoff. You write the script. This page audits it. It will not generate wording."
      />
      <Gate>
        <Desk />
      </Gate>
    </Stage>
  );
}

function Desk() {
  const { doc, save } = useStore();
  const stamp = doc("formats", "pieces")?.updated_at ?? 0;
  const [pieces, setPieces] = useState<Piece[]>(() => read(doc("formats", "pieces")?.body));
  const [current, setCurrent] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  useEffect(() => setPieces(read(doc("formats", "pieces")?.body)), [stamp, doc]);
  const piece = pieces.find((p) => p.id === current) ?? null;
  const format = FORMATS.find((f) => f.id === piece?.formatId) ?? FORMATS[0];
  const held = useRef(pieces);
  held.current = pieces;

  async function persist(next: Piece[]) {
    held.current = next;
    setPieces(next);
    await save("formats", "pieces", "Pieces", { pieces: next });
  }

  function draft(partial: Partial<Piece>) {
    if (!piece) return;
    const next = held.current.map((p) => (p.id === piece.id ? { ...p, ...partial } : p));
    held.current = next;
    setPieces(next);
  }

  async function create() {
    const name = title.trim();
    if (!name) return;
    const made: Piece = {
      id: uid(),
      title: name,
      account: ACCOUNTS[0].id,
      formatId: FORMATS[0].id,
      hook: "",
      buildup: "",
      payoff: "",
      audit: freshAudit(),
    };
    await persist([made, ...pieces]);
    setCurrent(made.id);
    setTitle("");
    toast.success("Piece opened");
  }

  function patch(partial: Partial<Piece>) {
    if (!piece) return;
    const next = pieces.map((p) => (p.id === piece.id ? { ...p, ...partial } : p));
    void persist(next);
  }

  return (
    <div className="grid gap-8">
      <section>
        <h2 className="mb-3 text-sm font-semibold">Format library</h2>
        <ul className="grid gap-3 md:grid-cols-2">
          {FORMATS.map((item) => (
            <li key={item.id} className="rounded-[14px] border border-[var(--line)] bg-[var(--panel)] p-4">
              <p className="font-semibold">{item.name}</p>
              <ol className="mt-3 grid gap-2">
                {item.beats.map((beat) => (
                  <li key={beat.name}>
                    <span className="text-[12px] font-semibold uppercase tracking-wide text-[var(--glow)]">{beat.name}</span>
                    <p className="text-sm text-[var(--mut)]">{beat.job}</p>
                  </li>
                ))}
              </ol>
            </li>
          ))}
        </ul>
      </section>
      <section className="grid gap-4 lg:grid-cols-[220px_minmax(0,1fr)]">
        <div>
          <h2 className="mb-3 text-sm font-semibold">Pieces</h2>
          <form
            className="mb-3 grid gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              void create();
            }}
          >
            <Label htmlFor="new-piece">New piece</Label>
            <Input id="new-piece" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Working title" />
            <Button type="submit" size="sm">
              Open a blank
            </Button>
          </form>
          {pieces.length === 0 ? <Empty title="No pieces" body="Open a blank when you are ready to write. The fields start empty." /> : null}
          <ul className="grid gap-1">
            {pieces.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  onClick={() => setCurrent(p.id)}
                  className="w-full rounded-[10px] px-3 py-2 text-left text-sm hover:bg-[var(--navon)]"
                  aria-current={p.id === current ? "true" : undefined}
                  style={{ background: p.id === current ? "var(--navon)" : undefined }}
                >
                  {p.title}
                </button>
              </li>
            ))}
          </ul>
        </div>
        {piece ? (
          <form
            className="grid gap-4 rounded-[14px] border border-[var(--line)] bg-[var(--panel)] p-4"
            onSubmit={(e) => e.preventDefault()}
          >
            <p className="text-sm text-[var(--mut)]">
              Using <span className="text-[var(--ink)]">{format.name}</span>. The lines below are yours. Nothing here will fill them in.
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <Label htmlFor="acct">Account</Label>
                <select
                  id="acct"
                  className="mt-1 h-10 w-full rounded-[10px] border border-[var(--line)] bg-[var(--field)] px-3 text-sm"
                  value={piece.account}
                  onChange={(e) => patch({ account: e.target.value })}
                >
                  {ACCOUNTS.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="fmt">Format</Label>
                <select
                  id="fmt"
                  className="mt-1 h-10 w-full rounded-[10px] border border-[var(--line)] bg-[var(--field)] px-3 text-sm"
                  value={piece.formatId}
                  onChange={(e) => patch({ formatId: e.target.value })}
                >
                  {FORMATS.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <Field label="Hook" value={piece.hook} onChange={(hook) => draft({ hook })} onBlur={() => void persist(held.current)} placeholder="You write the opening line" />
            <Field label="Build-up, with mini-hooks" value={piece.buildup} onChange={(buildup) => draft({ buildup })} onBlur={() => void persist(held.current)} placeholder="You write the middle" />
            <Field label="Payoff" value={piece.payoff} onChange={(payoff) => draft({ payoff })} onBlur={() => void persist(held.current)} placeholder="You write the turn" />
            <div>
              <h3 className="text-sm font-semibold">Audit</h3>
              <p className="mt-1 text-sm text-[var(--mut)]">Pass, fail, or leave open. The note is for the analyst. It is not a rewrite.</p>
              <ul className="mt-3 grid gap-3">
                {piece.audit.map((check) => (
                  <li key={check.id} className="rounded-[12px] border border-[var(--line)] p-3">
                    <p className="text-sm font-medium">{check.label}</p>
                    <div className="mt-2 flex gap-2">
                      <Button type="button" size="sm" variant={check.pass === true ? "default" : "quiet"} onClick={() => patch({ audit: piece.audit.map((c) => (c.id === check.id ? { ...c, pass: true } : c)) })}>
                        Pass
                      </Button>
                      <Button type="button" size="sm" variant={check.pass === false ? "default" : "quiet"} onClick={() => patch({ audit: piece.audit.map((c) => (c.id === check.id ? { ...c, pass: false } : c)) })}>
                        Fail
                      </Button>
                      <Button type="button" size="sm" variant="ghost" onClick={() => patch({ audit: piece.audit.map((c) => (c.id === check.id ? { ...c, pass: null } : c)) })}>
                        Open
                      </Button>
                    </div>
                      <Textarea
                      className="mt-2"
                      value={check.note}
                      placeholder="Analyst note"
                      onChange={(e) => draft({ audit: piece.audit.map((c) => (c.id === check.id ? { ...c, note: e.target.value } : c)) })}
                      onBlur={() => void persist(held.current)}
                    />
                  </li>
                ))}
              </ul>
            </div>
          </form>
        ) : (
          <Empty title="Pick a piece" body="Or open a blank. The three fields stay empty until you type." />
        )}
      </section>
    </div>
  );
}

function Field({ label, value, onChange, onBlur, placeholder }: { label: string; value: string; onChange: (value: string) => void; onBlur: () => void; placeholder: string }) {
  return (
    <div>
      <Label>{label}</Label>
      <Textarea className="mt-1" value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} onBlur={onBlur} />
    </div>
  );
}
