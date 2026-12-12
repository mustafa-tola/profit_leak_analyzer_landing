import { useEffect, useState } from 'react';
import type { ComponentType } from 'react';
import { Hero } from '../components/Hero';
import { IndustriesSection } from '../components/IndustriesSection';
import { LeaksSection } from '../components/LeaksSection';
import { HowItWorks } from '../components/HowItWorks';
import { Pricing } from '../components/Pricing';
import { FaqSection } from '../components/FaqSection';
import { LeadForm } from '../components/LeadForm';
import type { PlanId } from '../data/pricing';

type DashboardPreviewProps = { isDark: boolean };

/**
 * The dashboard preview is heavy (it pulls in Recharts), so it is loaded as a
 * separate chunk after hydration. It deliberately does NOT use `React.lazy` +
 * `Suspense`: the prerendered HTML contains the fallback, and a Suspense
 * boundary that flips during hydration makes React discard the server markup
 * and log a recoverable error (#419). Mounting it from an effect keeps the
 * first client render identical to the prerendered document, then swaps the
 * real chart in.
 */
function useDashboardPreview() {
  const [Component, setComponent] = useState<ComponentType<DashboardPreviewProps> | null>(null);

  useEffect(() => {
    let active = true;
    import('../components/dashboard/DashboardPreview').then((module) => {
      if (active) setComponent(() => module.DashboardPreview);
    });
    return () => {
      active = false;
    };
  }, []);

  return Component;
}

type HomeProps = { isDark: boolean };

export function Home({ isDark }: HomeProps) {
  const [selectedPlan, setSelectedPlan] = useState<PlanId>('free');
  const DashboardPreview = useDashboardPreview();

  return (
    <main>
      <Hero />
      <IndustriesSection />
      <LeaksSection />
      <HowItWorks />
      {DashboardPreview ? <DashboardPreview isDark={isDark} /> : <DashboardPreviewFallback />}
      <Pricing onSelectPlan={setSelectedPlan} />
      <FaqSection />
      <LeadForm plan={selectedPlan} onPlanChange={setSelectedPlan} />
    </main>
  );
}

function DashboardPreviewFallback() {
  return (
    <section
      id="demo"
      aria-busy="true"
      aria-label="Loading dashboard preview"
      className="bg-[#F1F5F9] py-24 sm:py-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <div className="h-8 w-2/3 max-w-lg animate-pulse rounded-md bg-surface" />
        <div className="mt-4 h-4 w-full max-w-2xl animate-pulse rounded bg-subtle" />
        <div className="mt-12 min-h-[560px] animate-pulse rounded-[14px] border border-line bg-surface" />
      </div>
    </section>
  );
}
