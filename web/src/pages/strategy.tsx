import { useEffect, useState } from "react";
import { DndContext, PointerSensor, KeyboardSensor, useDraggable, useDroppable, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { toast } from "sonner";
import { Empty, Gate, PageHead, Stage } from "@/components/bits";
import { Button, Dialog, DialogContent, Input, Label } from "@/components/ui";
import { COLUMNS } from "@/lib/content";
import { useStore } from "@/lib/store";
import { ACCOUNTS, uid } from "@/lib/utils";

type Card = { id: string; title: string; account: string; column: string };
type Cal = { id: string; title: string; account: string; date: string };

function asCards(body: unknown): Card[] {
  const cards = (body as { cards?: Card[] } | null)?.cards;
  return Array.isArray(cards) ? cards : [];
}
function asItems(body: unknown): Cal[] {
  const items = (body as { items?: Cal[] } | null)?.items;
  return Array.isArray(items) ? items : [];
}

function weekDays(anchor: Date): Date[] {
  const d = new Date(anchor);
  const monday = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - monday);
  d.setHours(12, 0, 0, 0);
  return Array.from({ length: 7 }, (_, i) => {
    const x = new Date(d);
    x.setDate(d.getDate() + i);
    return x;
  });
}
function iso(d: Date): string {
  const z = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
}

export function StrategyPage() {
  return (
    <Stage section="strategy">
      <PageHead
        kicker="Content strategy"
        title="Board and week"
        lede="Drag a card across the loop, or onto a day. Nothing is seeded. A card exists only after you add it."
      />
      <Gate>
        <Planner />
      </Gate>
    </Stage>
  );
}

function Planner() {
  const { doc, save } = useStore();
  const boardStamp = doc("strategy", "board")?.updated_at ?? 0;
  const calStamp = doc("strategy", "calendar")?.updated_at ?? 0;
  const [cards, setCards] = useState<Card[]>(() => asCards(doc("strategy", "board")?.body));
  const [items, setItems] = useState<Cal[]>(() => asItems(doc("strategy", "calendar")?.body));
  const [anchor, setAnchor] = useState(() => new Date());
  const [open, setOpen] = useState<"card" | "day" | null>(null);
  const [day, setDay] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [account, setAccount] = useState<string>(ACCOUNTS[0].id);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }), useSensor(KeyboardSensor));

  useEffect(() => setCards(asCards(doc("strategy", "board")?.body)), [boardStamp, doc]);
  useEffect(() => setItems(asItems(doc("strategy", "calendar")?.body)), [calStamp, doc]);

  function moveCard(event: DragEndEvent) {
    const over = event.over ? String(event.over.id) : "";
    const column = COLUMNS.some((c) => c.id === over) ? over : cards.find((c) => c.id === over)?.column;
    if (!column || column === cards.find((c) => c.id === event.active.id)?.column) return;
    const next = cards.map((c) => (c.id === event.active.id ? { ...c, column } : c));
    setCards(next);
    void save("strategy", "board", "Board", { cards: next });
  }

  function moveDay(event: DragEndEvent) {
    const over = event.over ? String(event.over.id) : "";
    if (!over.startsWith("day:")) return;
    const date = over.slice(4);
    const next = items.map((item) => (item.id === event.active.id ? { ...item, date } : item));
    setItems(next);
    void save("strategy", "calendar", "Calendar", { items: next });
  }

  async function add() {
    const name = title.trim();
    if (!name) return;
    if (open === "card") {
      const next = [{ id: uid(), title: name, account, column: "ideas" }, ...cards];
      setCards(next);
      await save("strategy", "board", "Board", { cards: next });
    } else if (day) {
      const next = [{ id: uid(), title: name, account, date: day }, ...items];
      setItems(next);
      await save("strategy", "calendar", "Calendar", { items: next });
    }
    setTitle("");
    setOpen(null);
    toast.success("Added");
  }

  const days = weekDays(anchor);

  return (
    <div className="grid gap-10">
      <section>
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold">Backlog</h2>
          <Button type="button" size="sm" onClick={() => setOpen("card")}>
            Add an idea
          </Button>
        </div>
        {cards.length === 0 ? <Empty title="No cards" body="The columns are the loop. They stay empty until you put an idea in the first one." /> : null}
        <DndContext sensors={sensors} onDragEnd={moveCard}>
          <div className="mt-3 flex gap-3 overflow-x-auto pb-2">
            {COLUMNS.map((col) => (
              <Column key={col.id} id={col.id} title={col.title} cards={cards.filter((c) => c.column === col.id)} />
            ))}
          </div>
        </DndContext>
      </section>
      <section>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-semibold">This week</h2>
          <div className="flex gap-2">
            <Button type="button" variant="quiet" size="sm" onClick={() => setAnchor(new Date(anchor.getFullYear(), anchor.getMonth(), anchor.getDate() - 7))}>
              Previous
            </Button>
            <Button type="button" variant="quiet" size="sm" onClick={() => setAnchor(new Date())}>
              This week
            </Button>
            <Button type="button" variant="quiet" size="sm" onClick={() => setAnchor(new Date(anchor.getFullYear(), anchor.getMonth(), anchor.getDate() + 7))}>
              Next
            </Button>
          </div>
        </div>
        <DndContext sensors={sensors} onDragEnd={moveDay}>
          <div className="grid grid-cols-2 gap-2 md:grid-cols-7">
            {days.map((d) => {
              const key = iso(d);
              const mine = items.filter((item) => item.date === key);
              return <Day key={key} date={d} iso={key} items={mine} onAdd={() => { setDay(key); setOpen("day"); }} />;
            })}
          </div>
        </DndContext>
      </section>
      <Dialog open={open !== null} onOpenChange={(v) => setOpen(v ? open : null)}>
        <DialogContent title={open === "day" ? "Put it on this day" : "Add an idea"}>
          <form
            className="grid gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              void add();
            }}
          >
            <Label htmlFor="piece-title">Title</Label>
            <Input id="piece-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Name the piece" autoFocus />
            <Label htmlFor="piece-account">Where it runs</Label>
            <select id="piece-account" className="h-10 rounded-[10px] border border-[var(--line)] bg-[var(--field)] px-3 text-sm" value={account} onChange={(e) => setAccount(e.target.value)}>
              {ACCOUNTS.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.label}
                </option>
              ))}
            </select>
            <Button type="submit">Add</Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Column({ id, title, cards }: { id: string; title: string; cards: Card[] }) {
  const { setNodeRef, isOver } = useDroppable({ id });
  return (
    <div ref={setNodeRef} className="flex w-52 shrink-0 flex-col rounded-[12px] border border-[var(--line)] bg-[var(--field)] p-2" style={{ outline: isOver ? "2px solid var(--glow)" : undefined }}>
      <div className="flex items-center justify-between px-1 py-1">
        <span className="text-[12px] font-semibold uppercase tracking-wide text-[var(--mut)]">{title}</span>
        <span className="num text-[12px] text-[var(--mut)]">{cards.length}</span>
      </div>
      <div className="grid min-h-24 gap-2">
        {cards.map((card) => (
          <DragCard key={card.id} id={card.id} title={card.title} meta={ACCOUNTS.find((a) => a.id === card.account)?.label ?? card.account} />
        ))}
      </div>
    </div>
  );
}

function Day({ date, iso: key, items, onAdd }: { date: Date; iso: string; items: Cal[]; onAdd: () => void }) {
  const { setNodeRef, isOver } = useDroppable({ id: `day:${key}` });
  return (
    <div ref={setNodeRef} className="min-h-36 rounded-[12px] border border-[var(--line)] bg-[var(--panel)] p-2" style={{ outline: isOver ? "2px solid var(--glow)" : undefined }}>
      <div className="flex items-center justify-between">
        <span className="text-[12px] font-semibold text-[var(--mut)]">
          {date.toLocaleDateString([], { weekday: "short" })} <span className="num text-[var(--ink)]">{date.getDate()}</span>
        </span>
        <button type="button" className="h-7 rounded-md px-1.5 text-[12px] font-semibold text-[var(--glow)]" onClick={onAdd}>
          Add
        </button>
      </div>
      <div className="mt-2 grid gap-1.5">
        {items.map((item) => (
          <DragCard key={item.id} id={item.id} title={item.title} meta={ACCOUNTS.find((a) => a.id === item.account)?.label ?? item.account} />
        ))}
      </div>
    </div>
  );
}

function DragCard({ id, title, meta }: { id: string; title: string; meta: string }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id });
  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      className="cursor-grab rounded-[10px] border border-[var(--line)] bg-[var(--panel)] px-2.5 py-2 active:cursor-grabbing"
      style={{ transform: CSS.Translate.toString(transform), opacity: isDragging ? 0.65 : 1 }}
    >
      <p className="text-sm font-medium leading-5">{title}</p>
      <p className="text-[11px] text-[var(--mut)]">{meta}</p>
    </div>
  );
}
