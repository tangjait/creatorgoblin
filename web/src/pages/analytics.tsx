import { useState } from "react";
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";
import { Empty, Gate, PageHead, Sample, Stage, textOf } from "@/components/bits";
import { Label, Switch } from "@/components/ui";
import { SAMPLE_SERIES } from "@/lib/content";
import { useStore, type Doc } from "@/lib/store";

const STARS = [
  { key: "watch_time", label: "Watch time", hint: "Average or total, whichever you track. The agent posts the number." },
  { key: "views", label: "Views", hint: "The view count for the window you care about." },
  { key: "sends", label: "Sends", hint: "DMs, shares, or the one ask. Name it in the post." },
] as const;

function shown(doc: Doc | undefined): string | null {
  if (!doc) return null;
  if (typeof doc.body === "string") return doc.body;
  if (doc.body && typeof doc.body === "object" && "value" in doc.body) return String((doc.body as { value: unknown }).value);
  return textOf(doc.body);
}

export function AnalyticsPage() {
  const [sample, setSample] = useState(false);
  return (
    <Stage section="analytics">
      <PageHead
        kicker="Analytics"
        title="Watch time, views, sends"
        lede="Those three are the read on a piece. GoblinChat counts below are queried from this Worker's database. A zero is a zero. Sample is a switch, and it is not stored."
      />
      <Gate>
        <Stars />
        <section className="mt-8">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-semibold">Shape of a week</h2>
            <div className="flex items-center gap-3">
              <Label htmlFor="sample-chart">Show sample</Label>
              <Switch id="sample-chart" checked={sample} onCheckedChange={setSample} />
            </div>
          </div>
          {sample ? (
            <div className="rounded-[14px] border border-[#8a5a00] bg-[var(--panel)] p-4">
              <div className="mb-3 flex items-center gap-2">
                <Sample on />
                <p className="text-sm text-[var(--mut)]">Invented week, so you can see the chart. Not your pages.</p>
              </div>
              <div className="grid gap-4 md:grid-cols-3">
                <SampleLine name="Watch time" dataKey="watch" color="#d6f25c" />
                <SampleLine name="Views" dataKey="views" color="#f3f6ef" />
                <SampleLine name="Sends" dataKey="sends" color="#e6b15c" />
              </div>
            </div>
          ) : (
            <Empty title="No series posted" body="Turn on sample to see the chart's shape, or have an agent post analytics documents. The sample never writes to the database." />
          )}
        </section>
        <Goblin />
      </Gate>
    </Stage>
  );
}

function SampleLine({ name, dataKey, color }: { name: string; dataKey: "watch" | "views" | "sends"; color: string }) {
  const last = SAMPLE_SERIES[SAMPLE_SERIES.length - 1][dataKey];
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <p className="text-[12px] font-semibold uppercase tracking-wide text-[var(--mut)]">{name}</p>
        <p className="num text-lg font-semibold" style={{ color }}>{last}</p>
      </div>
      <LineChart width={280} height={120} data={SAMPLE_SERIES}>
        <CartesianGrid stroke="#2c382f" vertical={false} />
        <XAxis dataKey="day" stroke="#a8b5aa" fontSize={11} tickLine={false} axisLine={false} />
        <YAxis hide domain={["dataMin - 1", "dataMax + 1"]} />
        <Line type="monotone" dataKey={dataKey} stroke={color} strokeWidth={2.5} dot={false} isAnimationActive={false} />
      </LineChart>
    </div>
  );
}

function Stars() {
  const { doc } = useStore();
  return (
    <div className="grid gap-3 md:grid-cols-3">
      {STARS.map((star) => {
        const row = doc("analytics", star.key);
        const value = shown(row);
        return (
          <article key={star.key} className="min-h-36 rounded-[14px] border border-[var(--line)] bg-[var(--panel)] p-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[12px] font-semibold uppercase tracking-wide text-[var(--mut)]">{star.label}</h2>
              <Sample on={row?.sample} />
            </div>
            {value ? (
              <p className="num display mt-4 text-[40px] leading-none">{value}</p>
            ) : (
              <p className="mt-4 text-sm leading-6 text-[var(--mut)]">Waiting on a post. {star.hint}</p>
            )}
          </article>
        );
      })}
    </div>
  );
}

function Goblin() {
  const { goblin } = useStore();
  if (!goblin) return <p className="mt-8 text-sm text-[var(--mut)]">GoblinChat counts could not be read.</p>;
  const rows = [
    ["Contacts", goblin.contacts],
    ["New contacts, 7d", goblin.new_contacts],
    ["Inbound DMs, 7d", goblin.inbound],
    ["DM sends, 7d", goblin.dm_sends],
    ["Keyword hits, 7d", goblin.keyword_hits],
    ["Live flows", goblin.live_flows],
  ] as const;
  return (
    <section className="mt-8">
      <h2 className="text-sm font-semibold">GoblinChat, live</h2>
      <p className="mt-1 text-sm text-[var(--mut)]">Read just now from this database. A local studio starts at zero.</p>
      <dl className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-3">
        {rows.map(([label, n]) => (
          <div key={label} className="rounded-[12px] border border-[var(--line)] bg-[var(--panel)] px-4 py-3">
            <dt className="text-[12px] text-[var(--mut)]">{label}</dt>
            <dd className="num mt-1 text-2xl font-semibold">{n}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
