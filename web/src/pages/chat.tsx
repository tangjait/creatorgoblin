import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Stage } from "@/components/bits";
import { Skeleton, Tabs, TabsList, TabsTrigger } from "@/components/ui";
import { CHAT_PANELS } from "@/lib/content";

export function ChatPage() {
  const { panel } = useParams();
  const navigate = useNavigate();
  const current = CHAT_PANELS.some((p) => p.id === panel) ? panel! : "dashboard";
  const src = CHAT_PANELS.find((p) => p.id === current)?.path ?? CHAT_PANELS[0].path;
  const [ready, setReady] = useState(false);

  return (
    <Stage section="chat" fill>
      <div className="flex h-full min-h-0 flex-col gap-3">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--glow)]">GoblinChat</p>
            <h1 className="display mt-1 text-[32px] leading-none">DMs, in the studio</h1>
          </div>
          <p className="max-w-sm text-sm text-[var(--mut)]">Same login, same database. Open a flow and the editor stays in this frame.</p>
        </div>
        <Tabs
          value={current}
          onValueChange={(id) => {
            setReady(false);
            navigate(id === "dashboard" ? "/chat" : `/chat/${id}`);
          }}
        >
          <TabsList aria-label="GoblinChat">
            {CHAT_PANELS.map((item) => (
              <TabsTrigger key={item.id} value={item.id}>
                {item.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <div className="relative min-h-0 flex-1">
          {ready ? null : <Skeleton className="absolute inset-0" />}
          <iframe
            key={src}
            title={`GoblinChat ${current}`}
            src={src}
            className="h-full w-full rounded-[12px] border border-[var(--line)] bg-[var(--panel)]"
            onLoad={() => setReady(true)}
          />
        </div>
      </div>
    </Stage>
  );
}
