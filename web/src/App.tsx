import { lazy, Suspense, type ReactNode } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster } from "sonner";
import { Skeleton } from "@/components/ui";
import { Shell } from "@/components/shell";
import { TooltipProvider } from "@/components/ui";
import { StoreProvider } from "@/lib/store";
import { ChatPage } from "@/pages/chat";
import { HomePage } from "@/pages/home";
import { ResearchPage, SkillsPage, TipsPage, TrendsPage } from "@/pages/notes";
import { WorkflowsPage } from "@/pages/workflows";

const AnalyticsPage = lazy(() => import("@/pages/analytics").then((m) => ({ default: m.AnalyticsPage })));
const FormatsPage = lazy(() => import("@/pages/formats").then((m) => ({ default: m.FormatsPage })));
const StrategyPage = lazy(() => import("@/pages/strategy").then((m) => ({ default: m.StrategyPage })));

function Hold({ children }: { children: ReactNode }) {
  return <Suspense fallback={<div className="grid gap-3" aria-busy="true"><Skeleton className="h-8 w-40" /><Skeleton className="h-40" /></div>}>{children}</Suspense>;
}

export function App() {
  return (
    <StoreProvider>
      <TooltipProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<Shell />}>
              <Route index element={<HomePage />} />
              <Route path="workflows" element={<WorkflowsPage />} />
              <Route path="research" element={<ResearchPage />} />
              <Route path="strategy" element={<Hold><StrategyPage /></Hold>} />
              <Route path="analytics" element={<Hold><AnalyticsPage /></Hold>} />
              <Route path="trends" element={<TrendsPage />} />
              <Route path="formats" element={<Hold><FormatsPage /></Hold>} />
              <Route path="skills" element={<SkillsPage />} />
              <Route path="tips" element={<TipsPage />} />
              <Route path="chat" element={<ChatPage />} />
              <Route path="chat/:panel" element={<ChatPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
        <Toaster theme="dark" position="bottom-right" toastOptions={{ style: { background: "var(--panel)", color: "var(--ink)", border: "1px solid var(--line)" } }} />
      </TooltipProvider>
    </StoreProvider>
  );
}
