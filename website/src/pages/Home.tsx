import { Hero } from '../components/Hero';
import { HowItWorks } from '../components/HowItWorks';
import { CapabilitiesSection } from '../components/CapabilitiesSection';
import { EcommerceSolution } from '../components/SolutionSections';
import { ProductDemoSection } from '../components/ProductDemoSection';
import { AskForQuote } from '../components/AskForQuote';
import { FaqSection } from '../components/FaqSection';
import { LeadForm } from '../components/LeadForm';

export function Home({ theme }: { theme: 'light' | 'dark' }) {
  return (
    <main className="marketing-home">
      <Hero theme={theme} />
      <HowItWorks />
      <CapabilitiesSection theme={theme} />
      <EcommerceSolution />
      <ProductDemoSection />
      <AskForQuote />
      <FaqSection />
      <LeadForm />
    </main>
  );
}
