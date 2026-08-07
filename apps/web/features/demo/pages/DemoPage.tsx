"use client";

import { useState } from "react";
import { OrchestratorTab } from "@/features/orchestrator/components/OrchestratorTab";
import { PipelineTab } from "@/features/pipeline/components/PipelineTab";
import { ReflectionTab } from "@/features/reflection/components/ReflectionTab";
import { RouterTab } from "@/features/router/components/RouterTab";
import { DemoTabs } from "../components/DemoTabs";
import type { DemoTab } from "../constants";
import { TraceLogProvider } from "../context/TraceLogContext";

export function DemoPage({ initialTab }: { initialTab: DemoTab }) {
  const [activeTab, setActiveTab] = useState<DemoTab>(initialTab);

  return (
    <TraceLogProvider>
      <DemoTabs activeTab={activeTab} onSelectTab={setActiveTab} />
      <div className="mx-auto max-w-[1160px] px-8 py-16">
        {activeTab === "pipeline" && <PipelineTab />}
        {activeTab === "router" && <RouterTab />}
        {activeTab === "reflection" && <ReflectionTab />}
        {activeTab === "orchestrator" && <OrchestratorTab />}
      </div>
    </TraceLogProvider>
  );
}
