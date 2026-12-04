export const LOOP = [
  { id: "ideas", who: "TJ", title: "Weekly idea pass", detail: "One sitting. Dump what the pages and the client work actually did this week. No ranking yet." },
  { id: "rank", who: "Jev", title: "Jev ranks the ideas", detail: "Jev orders the pile. The studio stores the ranking when the agent posts it. It does not invent one." },
  { id: "pick", who: "TJ", title: "TJ picks one", detail: "One idea leaves the pile. The rest stay on the board until next week." },
  { id: "research", who: "TJ", title: "About 30 minutes of research", detail: "Half an hour, then stop. Notes land in Market research, attached to this piece." },
  { id: "structure", who: "TJ", title: "Three lines: hook, build-up, payoff", detail: "The shape only. Build-up is where the mini-hooks go. The lines themselves are yours." },
  { id: "script", who: "TJ", title: "TJ writes the script", detail: "You write it. creatorgoblin will not draft, rewrite, or suggest the wording." },
  { id: "audit", who: "Analyst", title: "Analyst audit", detail: "The analyst checks the shape: hook first, mini-hooks in the build, payoff answers the hook, one send." },
  { id: "film", who: "TJ", title: "Film the hook first", detail: "Hook before the rest of the piece. Three to five takes. Then the build and the payoff." },
  { id: "h24", who: "TJ", title: "24 hour check", detail: "Watch time, views, sends. Those three, nothing else, the day after it goes up." },
  { id: "d7", who: "TJ", title: "7 day check", detail: "The same three numbers a week later. That is the read on whether the format holds." },
] as const;

export const COLUMNS = [
  { id: "ideas", title: "Ideas" },
  { id: "research", title: "Research" },
  { id: "structure", title: "Structure" },
  { id: "script", title: "Script" },
  { id: "audit", title: "Audit" },
  { id: "film", title: "Film" },
  { id: "check", title: "24h / 7d" },
] as const;

export const FORMATS = [
  {
    id: "tension",
    name: "Tension, mechanism, payoff",
    beats: [
      { name: "Hook", job: "Name the tension in the first second." },
      { name: "Build-up", job: "Walk the mechanism. A mini-hook each time the viewer could leave." },
      { name: "Payoff", job: "Answer the tension you opened with." },
    ],
  },
  {
    id: "myth",
    name: "Myth, then the correction",
    beats: [
      { name: "Hook", job: "State the myth as if you believed it." },
      { name: "Build-up", job: "Show the crack. Mini-hooks are the evidence, one at a time." },
      { name: "Payoff", job: "The correction, in one move." },
    ],
  },
  {
    id: "number",
    name: "One number, one reason, one action",
    beats: [
      { name: "Hook", job: "The number, alone." },
      { name: "Build-up", job: "Why that number, with a mini-hook before the reason lands." },
      { name: "Payoff", job: "The single action. One send." },
    ],
  },
  {
    id: "day",
    name: "A day, with a turn",
    beats: [
      { name: "Hook", job: "The ordinary moment that is about to turn." },
      { name: "Build-up", job: "The day, cut so each beat earns the next." },
      { name: "Payoff", job: "The turn. It has to pay off the opening moment." },
    ],
  },
] as const;

export const AUDIT = [
  { id: "hook-first", label: "The hook is what gets filmed first" },
  { id: "mini", label: "The build-up has mini-hooks, not one long middle" },
  { id: "payoff", label: "The payoff answers the hook" },
  { id: "send", label: "One send, one ask" },
  { id: "note", label: "The note is about structure, not a rewrite of the words" },
] as const;

export const CATALOG = [
  { name: "Jev", job: "Ranks the weekly idea pile. Posts the order through the agent sync." },
  { name: "Research desk", job: "Half-hour notes for the idea TJ picked. Lives in Market research." },
  { name: "Analyst", job: "Audits the shape of a script TJ already wrote. Does not write one." },
  { name: "GoblinChat", job: "Instagram DM flows for the pages. Keyword hits, sends, new contacts." },
  { name: "Agent sync", job: "POST /api/updates after real work, so this studio stays current." },
] as const;

export const TIPS = [
  { title: "Film the hook first", body: "The hook is a separate setup. Get it before the rest of the piece exists, so the opening is not an afterthought." },
  { title: "Three to five takes", body: "Stop at five. The fifth take is the check, not a search for a sixth." },
  { title: "Mini-hooks in the build", body: "The middle dies when it is one explanation. Each mini-hook is a reason to stay for the next line." },
  { title: "Watch time, views, sends", body: "24 hours later, then 7 days later. If a number is not one of those three, it does not change the next piece." },
  { title: "One send", body: "The DM, the comment keyword, the link. Pick one ask. GoblinChat can carry it. A second ask splits it." },
  { title: "You write the script", body: "The studio holds the shape, the audit, and the calendar. The sentences stay yours." },
] as const;

export const SAMPLE_SERIES = [
  { day: "Mon", watch: 18, views: 2400, sends: 40 },
  { day: "Tue", watch: 22, views: 3100, sends: 55 },
  { day: "Wed", watch: 16, views: 1900, sends: 28 },
  { day: "Thu", watch: 27, views: 4200, sends: 71 },
  { day: "Fri", watch: 24, views: 3600, sends: 63 },
  { day: "Sat", watch: 31, views: 5100, sends: 88 },
  { day: "Sun", watch: 21, views: 2800, sends: 44 },
];

export const CHAT_PANELS = [
  { id: "dashboard", label: "Dashboard", path: "/admin/dashboard?embed=1" },
  { id: "flows", label: "Flows", path: "/admin/automations?embed=1" },
  { id: "inbox", label: "Inbox", path: "/admin/inbox?embed=1" },
  { id: "contacts", label: "Contacts", path: "/admin/contacts?embed=1" },
  { id: "ai", label: "AI", path: "/admin/ai?embed=1" },
  { id: "settings", label: "Settings", path: "/admin/settings?embed=1" },
] as const;
