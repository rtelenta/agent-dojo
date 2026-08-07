import { getTranslations } from "next-intl/server";
import { PatternSection } from "@/components/PatternSection";
import { OrchestratorDiagram } from "@/features/orchestrator/components/OrchestratorDiagram";
import { PipelineDiagram } from "@/features/pipeline/components/PipelineDiagram";
import { ReflectionDiagram } from "@/features/reflection/components/ReflectionDiagram";
import { RouterDemo } from "@/features/router/components/RouterDemo";
import { Footer } from "../components/Footer";
import { Hero } from "../components/Hero";
import { HowItWorks } from "../components/HowItWorks";

type PatternKey = "pipeline" | "router" | "reflection" | "orchestrator";

async function metaRowsFor(patternKey: PatternKey) {
  const t = await getTranslations(`landing.patterns.${patternKey}`);
  const tLabels = await getTranslations("landing.metaLabels");
  return [
    { label: tLabels("bestFor"), value: t("bestFor") },
    { label: tLabels("example"), value: t("example") },
    { label: tLabels("latency"), value: t("latency") },
  ];
}

export async function HomePage() {
  const tPipeline = await getTranslations("landing.patterns.pipeline");
  const tRouter = await getTranslations("landing.patterns.router");
  const tReflection = await getTranslations("landing.patterns.reflection");
  const tOrchestrator = await getTranslations("landing.patterns.orchestrator");

  return (
    <>
      <Hero />
      <HowItWorks />

      <PatternSection
        id="pipeline"
        kanji="順"
        eyebrow={tPipeline("eyebrow")}
        avatar="eris"
        avatarAlt={tPipeline("avatarAlt")}
        title={tPipeline("title")}
        description={tPipeline("description")}
        demoHref="/demo?tab=pipeline"
        demoLabel={tPipeline("demoLink")}
        metaRows={await metaRowsFor("pipeline")}
        panelTag="SIMULATED RUN · SAMPLE ANILIST RECORDS"
        diagram={<PipelineDiagram />}
      />

      <PatternSection
        id="router"
        kanji="分"
        eyebrow={tRouter("eyebrow")}
        avatar="nina"
        avatarAlt={tRouter("avatarAlt")}
        title={tRouter("title")}
        description={tRouter("description")}
        demoHref="/demo?tab=router"
        demoLabel={tRouter("demoLink")}
        demoLinkClassName="mb-8"
        metaRows={await metaRowsFor("router")}
        diagram={<RouterDemo />}
      />

      <PatternSection
        id="reflection"
        kanji="省"
        eyebrow={tReflection("eyebrow")}
        avatar="eris"
        avatarAlt={tReflection("avatarAlt")}
        title={tReflection("title")}
        description={tReflection("description")}
        demoHref="/demo?tab=reflection"
        demoLabel={tReflection("demoLink")}
        metaRows={await metaRowsFor("reflection")}
        panelTag="SIMULATED RUN · SAMPLE ANILIST RECORDS"
        diagram={<ReflectionDiagram />}
      />

      <PatternSection
        id="orchestrator"
        kanji="統"
        eyebrow={tOrchestrator("eyebrow")}
        avatar="nina"
        avatarAlt={tOrchestrator("avatarAlt")}
        title={tOrchestrator("title")}
        titleSize="long"
        description={tOrchestrator("description")}
        demoHref="/demo?tab=orchestrator"
        demoLabel={tOrchestrator("demoLink")}
        metaRows={await metaRowsFor("orchestrator")}
        panelTag="SIMULATED RUN · SAMPLE ANILIST RECORDS"
        diagram={<OrchestratorDiagram />}
      />

      <Footer />
    </>
  );
}
