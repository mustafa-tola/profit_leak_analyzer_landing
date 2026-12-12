import { useEffect, useRef, useState } from 'react';
import type { ComponentType } from 'react';
import { useLocation } from 'react-router-dom';
import { SectionHeader } from '../components/SectionHeader';
import { SampleBadge } from '../components/SampleBadge';
import { Hero } from '../components/Hero';
import { IndustriesSection } from '../components/IndustriesSection';
import { LeaksSection } from '../components/LeaksSection';
import { HowItWorks } from '../components/HowItWorks';
import { Pricing } from '../components/Pricing';
import { FaqSection } from '../components/FaqSection';
import { LeadForm } from '../components/LeadForm';
import type { PlanId } from '../data/pricing';

type DashboardPreviewProps = { isDark: boolean };

type HomeProps = { isDark: boolean };

export function Home({ isDark }: HomeProps) {
  const [selectedPlan, setSelectedPlan] = useState<PlanId>('free');

  return (
    <main className="marketing-home">
      <Hero />
      <IndustriesSection />
      <LeaksSection />
      <HowItWorks />
      <DemoSection isDark={isDark} />
      <Pricing onSelectPlan={setSelectedPlan} />
      <FaqSection />
      <LeadForm plan={selectedPlan} onPlanChange={setSelectedPlan} />
    </main>
  );
}

function DemoSection({ isDark }: DashboardPreviewProps) {
  const content = useRef<HTMLDivElement>(null);
  const { hash } = useLocation();
  const [requested, setRequested] = useState(false);
  const [Preview, setPreview] = useState<ComponentType<DashboardPreviewProps> | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (requested) return;
    if (hash === '#demo' || typeof IntersectionObserver === 'undefined') {
      setRequested(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) setRequested(true);
      },
      // Observe the content, excluding the section padding visible above #pricing.
      // Its top is 96–112px inside #demo, so this still gives about 600px notice.
      { rootMargin: '0px 0px 700px' },
    );
    if (content.current) observer.observe(content.current);
    return () => observer.disconnect();
  }, [hash, requested]);

  // Keep the first render identical to the prerendered document, even for /#demo.
  useEffect(() => {
    if (!requested) return;
    let active = true;
    import('../components/dashboard/DashboardPreview').then(
      (module) => { if (active) setPreview(() => module.DashboardPreview); },
      () => { if (active) setFailed(true); },
    );
    return () => { active = false; };
  }, [requested]);

  return (
    <section id="demo" aria-labelledby="demo-heading" className="bg-navy py-24 sm:py-28">
      <div ref={content} className="mx-auto max-w-6xl px-5 sm:px-6">
        <SectionHeader
          id="demo-heading"
          onDark
          title="Every rupee between checkout and payout"
          description="A preview of the Marginovia dashboard. All figures shown are sample data for illustration only."
          aside={<SampleBadge onDark label="All figures are sample data" />}
        />
        <div className="mt-12">
          {Preview ? (
            <Preview isDark={isDark} />
          ) : (
            <div className="grid min-h-[clamp(24rem,70svh,42rem)] place-items-center rounded-[14px] border border-line bg-surface p-6 text-center text-ink">
              {failed ? (
                <p role="alert">
                  The preview could not load.{' '}
                  <button type="button" className="font-semibold underline" onClick={() => window.location.reload()}>
                    Reload the page
                  </button>
                </p>
              ) : (
                <p role="status" aria-busy={requested} className="text-muted">
                  {requested ? 'Loading dashboard preview…' : 'Interactive dashboard preview'}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
