import { DEMO_TABS, type DemoTab } from "@/features/demo/constants";
import { DemoPage } from "@/features/demo/pages/DemoPage";

function resolveInitialTab(tab: string | string[] | undefined): DemoTab {
  const candidate = Array.isArray(tab) ? tab[0] : tab;
  return DEMO_TABS.includes(candidate as DemoTab)
    ? (candidate as DemoTab)
    : "pipeline";
}

export default async function Demo({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string | string[] }>;
}) {
  const { tab } = await searchParams;

  return <DemoPage initialTab={resolveInitialTab(tab)} />;
}
