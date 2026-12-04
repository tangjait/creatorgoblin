import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { toast } from "sonner";

export type Doc = {
  section: string;
  key: string;
  title: string | null;
  body: unknown;
  source: string | null;
  sample: boolean;
  updated_at: number;
};

export type Feed = {
  id: number;
  agent: string;
  kind: string;
  section: string | null;
  title: string | null;
  body: unknown;
  created_at: number;
};

export type Goblin = {
  days: number;
  contacts: number;
  new_contacts: number;
  inbound: number;
  dm_sends: number;
  keyword_hits: number;
  live_flows: number;
};

type RawDoc = Omit<Doc, "body" | "sample"> & { body: string; sample: number };
type RawFeed = Omit<Feed, "body"> & { body: string };

function parse(raw: string): unknown {
  try {
    return JSON.parse(raw);
  } catch {
    return raw;
  }
}

type State = {
  status: "loading" | "ready" | "error";
  error: string | null;
  documents: Doc[];
  updates: Feed[];
  goblin: Goblin | null;
  reload: () => void;
  save: (section: string, key: string, title: string | null, body: unknown) => Promise<void>;
  doc: (section: string, key: string) => Doc | undefined;
  docs: (section: string) => Doc[];
};

const Ctx = createContext<State | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<State["status"]>("loading");
  const [error, setError] = useState<string | null>(null);
  const [documents, setDocuments] = useState<Doc[]>([]);
  const [updates, setUpdates] = useState<Feed[]>([]);
  const [goblin, setGoblin] = useState<Goblin | null>(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const ctrl = new AbortController();
    setStatus("loading");
    fetch("/api/hub", { signal: ctrl.signal })
      .then(async (res) => {
        if (res.status === 401) {
          location.href = `/login?next=${encodeURIComponent(location.pathname)}`;
          return;
        }
        if (!res.ok) throw new Error(`Studio store answered ${res.status}`);
        const data = (await res.json()) as {
          documents: RawDoc[];
          updates: RawFeed[];
          goblinchat: Goblin | { error: string };
        };
        setDocuments(data.documents.map((d) => ({ ...d, body: parse(d.body), sample: d.sample === 1 })));
        setUpdates(data.updates.map((u) => ({ ...u, body: parse(u.body) })));
        setGoblin("contacts" in data.goblinchat ? data.goblinchat : null);
        setError(null);
        setStatus("ready");
      })
      .catch((e: unknown) => {
        if (ctrl.signal.aborted) return;
        setError(e instanceof Error ? e.message : "Could not load the studio");
        setStatus("error");
      });
    return () => ctrl.abort();
  }, [tick]);

  const save = useCallback(async (section: string, key: string, title: string | null, body: unknown) => {
    const next: Doc = { section, key, title, body, source: "tj", sample: false, updated_at: Date.now() };
    let prev: Doc[] = [];
    setDocuments((cur) => {
      prev = cur;
      return [next, ...cur.filter((d) => !(d.section === section && d.key === key))];
    });
    const res = await fetch("/api/hub", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ section, key, title, body }),
    });
    if (!res.ok) {
      setDocuments(prev);
      toast.error("That did not save");
      throw new Error("save failed");
    }
  }, []);

  const value = useMemo<State>(
    () => ({
      status,
      error,
      documents,
      updates,
      goblin,
      reload: () => setTick((n) => n + 1),
      save,
      doc: (section, key) => documents.find((d) => d.section === section && d.key === key),
      docs: (section) => documents.filter((d) => d.section === section),
    }),
    [status, error, documents, updates, goblin, save],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): State {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useStore outside provider");
  return ctx;
}
