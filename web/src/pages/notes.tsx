import { Empty, Gate, PageHead, Sample, Stage, textOf } from "@/components/bits";
import { CATALOG, TIPS } from "@/lib/content";
import { useStore } from "@/lib/store";
import { ago } from "@/lib/utils";

export function ResearchPage() {
  return (
    <NoteSection
      section="research"
      kicker="Market research"
      title="Half an hour, then stop"
      lede="Notes for the idea you picked. Agents post them here. Until then the desk is empty, which is an honest desk."
    />
  );
}

export function TrendsPage() {
  return (
    <NoteSection
      section="trends"
      kicker="Trend forecaster"
      title="What is coming, when someone looked"
      lede="A forecast only appears after an agent files one. There is no invented trend on this page."
    />
  );
}

export function SkillsPage() {
  const { docs } = useStore();
  return (
    <Stage section="skills">
      <PageHead
        kicker="Skills"
        title="The bench"
        lede="The catalog is the set of jobs this studio expects. A reported skill is something an agent actually posted. The two are not the same list."
      />
      <h2 className="mb-3 text-sm font-semibold">Catalog</h2>
      <ul className="grid gap-2 sm:grid-cols-2">
        {CATALOG.map((item) => (
          <li key={item.name} className="rounded-[12px] border border-[var(--line)] bg-[var(--panel)] p-4">
            <p className="font-semibold">{item.name}</p>
            <p className="mt-1 text-sm leading-6 text-[var(--mut)]">{item.job}</p>
          </li>
        ))}
      </ul>
      <h2 className="mb-3 mt-8 text-sm font-semibold">Reported by agents</h2>
      <Gate>
        <Posted section="skills" empty="No agent has reported a skill or a tool run yet." docs={docs("skills")} />
      </Gate>
    </Stage>
  );
}

export function TipsPage() {
  return (
    <Stage section="tips">
      <PageHead
        kicker="Tips and tricks"
        title="How the loop is run"
        lede="These are the working rules, not performance numbers. Extra notes from agents show up underneath, marked if they are sample."
      />
      <ul className="grid gap-3">
        {TIPS.map((tip) => (
          <li key={tip.title} className="rounded-[12px] border border-[var(--line)] bg-[var(--panel)] px-4 py-3">
            <p className="font-semibold">{tip.title}</p>
            <p className="mt-1 text-sm leading-6 text-[var(--mut)]">{tip.body}</p>
          </li>
        ))}
      </ul>
      <h2 className="mb-3 mt-8 text-sm font-semibold">From the agents</h2>
      <Gate>
        <AgentNotes section="tips" empty="No extra tip has been posted." />
      </Gate>
    </Stage>
  );
}

function NoteSection({ section, kicker, title, lede }: { section: string; kicker: string; title: string; lede: string }) {
  return (
    <Stage section={section}>
      <PageHead kicker={kicker} title={title} lede={lede} />
      <Gate>
        <AgentNotes section={section} empty="Nothing filed yet. A bot can POST a document in this section. See the README for the exact curl." />
      </Gate>
    </Stage>
  );
}

function AgentNotes({ section, empty }: { section: string; empty: string }) {
  const { docs } = useStore();
  return <Posted section={section} empty={empty} docs={docs(section)} />;
}

function Posted({ empty, docs }: { section: string; empty: string; docs: ReturnType<ReturnType<typeof useStore>["docs"]> }) {
  if (docs.length === 0) return <Empty title="Nothing here" body={empty} />;
  return (
    <ul className="grid gap-3">
      {docs.map((d) => (
        <li key={d.key} className="rounded-[12px] border border-[var(--line)] bg-[var(--panel)] p-4">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-semibold">{d.title || d.key}</p>
            <Sample on={d.sample} />
            <span className="num text-[12px] text-[var(--mut)]">{ago(d.updated_at)}</span>
          </div>
          {d.source ? <p className="mt-1 text-[11px] uppercase tracking-wide text-[var(--mut)]">{d.source}</p> : null}
          <pre className="mt-3 max-h-64 overflow-auto whitespace-pre-wrap font-sans text-sm leading-6 text-[var(--mut)]">{textOf(d.body)}</pre>
        </li>
      ))}
    </ul>
  );
}
