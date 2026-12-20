import { useState } from 'react';
import { Hero } from '../components/Hero';
import { HowItWorks } from '../components/HowItWorks';
import { CapabilitiesSection } from '../components/CapabilitiesSection';
import { EcommerceSolution, FreightSolution } from '../components/SolutionSections';
import { ProductDemoSection } from '../components/ProductDemoSection';
import { TrustSection } from '../components/TrustSection';
import { Pricing } from '../components/Pricing';
import { FaqSection } from '../components/FaqSection';
import { LeadForm } from '../components/LeadForm';
import type { PlanId } from '../data/pricing';

export function Home({ theme }: { theme: 'light' | 'dark' }) {
  const [selectedPlan, setSelectedPlan] = useState<PlanId>('free');

  return (
    <main className="marketing-home">
      <Hero theme={theme} />
      <HowItWorks />
      <CapabilitiesSection theme={theme} />
      <EcommerceSolution />
      <FreightSolution />
      <ProductDemoSection />
      <TrustSection />
      <Pricing onSelectPlan={setSelectedPlan} />
      <FaqSection />
      <LeadForm plan={selectedPlan} onPlanChange={setSelectedPlan} />
    </main>
  );
}
