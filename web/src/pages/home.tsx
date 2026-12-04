import { Link } from "react-router-dom";
import { Empty, Gate, PageHead, Stage, textOf } from "@/components/bits";
import { LOOP } from "@/lib/content";
import { useStore, type Doc } from "@/lib/store";
import { ago } from "@/lib/utils";

type Card = { id: string; title: string; column: string; account: string };

function cards(doc: Doc | undefined): Card[] {
  const body = doc?.body as { cards?: Card[] } | undefined;
  return Array.isArray(body?.cards) ? body.cards : [];
}

export function HomePage() {
  const { updates, doc } = useStore();
  const board = cards(doc("strategy", "board"));
  const moving = board.filter((c) => ["script", "audit", "film"].includes(c.column));
  const next = board.filter((c) => ["ideas", "research", "structure"].includes(c.column));

  return (
    <Stage section="home">
      <PageHead
        kicker="Status"
        title="What is moving"
        lede="In progress, what is next, and whatever the agents posted after real work. Empty means nothing has been logged."
      />
      <Gate>
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(260px,0.7fr)]">
          <div className="grid gap-6">
            <section>
              <h2 className="mb-3 text-sm font-semibold">In progress</h2>
              {moving.length === 0 ? (
                <Empty title="Nothing is in the cut" body="Pieces show up here once they sit in Script, Audit, or Film on the strategy board." />
              ) : (
                <ul className="grid gap-2">
                  {moving.map((c) => (
                    <li key={c.id} className="flex items-center justify-between gap-3 rounded-[12px] border border-[var(--line)] bg-[var(--panel)] px-4 py-3">
                      <span className="font-medium">{c.title}</span>
                      <span className="text-[12px] uppercase tracking-wide text-[var(--mut)]">{c.column}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
            <section>
              <h2 className="mb-3 text-sm font-semibold">Up next</h2>
              {next.length === 0 ? (
                <Empty title="The pile is empty" body="Add an idea on the strategy board. The weekly pass starts there." action={<Link className="text-sm font-semibold text-[var(--glow)]" to="/strategy">Open strategy</Link>} />
              ) : (
                <ul className="grid gap-2">
                  {next.slice(0, 5).map((c) => (
                    <li key={c.id} className="rounded-[12px] border border-[var(--line)] bg-[var(--panel)] px-4 py-3">
                      <span className="font-medium">{c.title}</span>
                      <span className="ml-2 text-[12px] text-[var(--mut)]">{c.account}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
          <section>
            <h2 className="mb-3 text-sm font-semibold">From the agents</h2>
            {updates.length === 0 ? (
              <Empty title="No agent posts yet" body="After meaningful work, a bot POSTs to /api/updates. The curl is in the README." />
            ) : (
              <ol className="grid gap-2">
                {updates.slice(0, 8).map((u) => (
                  <li key={u.id} className="rounded-[12px] border border-[var(--line)] bg-[var(--panel)] px-4 py-3">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="text-sm font-semibold">{u.title || u.kind}</span>
                      <time className="num shrink-0 text-[12px] text-[var(--mut)]" dateTime={new Date(u.created_at).toISOString()}>
                        {ago(u.created_at)}
                      </time>
                    </div>
                    <p className="mt-1 line-clamp-3 text-sm text-[var(--mut)]">{textOf(u.body)}</p>
                    <p className="mt-2 text-[11px] uppercase tracking-wide text-[var(--mut)]">{u.agent}</p>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>
        <section className="mt-8">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold">The ideas loop</h2>
            <Link to="/workflows" className="text-sm font-semibold text-[var(--glow)]">
              Open the loop
            </Link>
          </div>
          <ol className="flex gap-2 overflow-x-auto pb-2">
            {LOOP.map((step, i) => (
              <li key={step.id} className="w-40 shrink-0 rounded-[12px] border border-[var(--line)] bg-[var(--panel)] p-3">
                <span className="num text-[11px] text-[var(--mut)]">{String(i + 1).padStart(2, "0")}</span>
                <p className="mt-1 text-sm font-medium leading-5">{step.title}</p>
              </li>
            ))}
          </ol>
          <p className="mt-2 text-[12px] text-[var(--mut)]">A sample badge shows only on a post an agent marked as sample.</p>
        </section>
      </Gate>
    </Stage>
  );
}
