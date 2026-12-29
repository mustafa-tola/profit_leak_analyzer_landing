import { renderToStaticMarkup } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { describe, expect, it } from 'vitest';
import { AppShell } from '../../App';
import { DemoPage } from '../DemoPage';
import { Hero } from '../../components/Hero';
import { IndustriesPage } from '../IndustriesPage';
import { brand } from '../../data/brand';
import { findings, settlementStatus } from '../../data/dashboard';
import { ecommerceSettlementSample, freightSample, sourceTraceSample } from '../../data/sampleReport';

function render(node: React.ReactElement, location = '/') {
  return renderToStaticMarkup(<StaticRouter location={location}>{node}</StaticRouter>);
}

function shell(location = '/') {
  return render(
    <AppShell theme="light" setTheme={() => undefined} isDark={false} />,
    location,
  );
}

describe('approved marketing redesign', () => {
  it('uses the exact hero headline, purpose, CTAs and labelled sample screenshot', () => {
    const markup = render(<Hero />, '/');

    expect(markup).toContain(brand.hero.heading);
    expect(brand.hero.heading).toBe('See what was paid, what is missing, and why.');
    expect(markup).toContain('Upload your business records. Marginovia compares them and shows where money matches, where it does not, and what to check.');
    expect(markup).toContain('href="/demo"');
    expect(markup).toContain('href="/#request-demo"');
    expect(markup).not.toContain('Book a demo');
    expect(markup).toContain('Real product screen. Figures are examples. Flagged items need review.');
    
    expect(markup).toContain('View sample report');
    expect(markup).toContain('src="/images/sample-report-light.webp"');
    expect(render(<Hero theme="dark" />, '/')).toContain('sample-report-dark.webp');
    expect(markup).toContain('Example data');
  });

  it('renders the approved homepage section order with navigation and footer around it', () => {
    const markup = shell('/');
    const ids = [
      'top',
      'how-it-works',
      'capabilities',
      'industries',

      'demo',

      'ask-for-quote',
      'faqs',
      'request-demo',
    ];
    const positions = ids.map((id) => {
      const position = markup.indexOf(`id="${id}"`);
      expect(position, `missing homepage section #${id}`).toBeGreaterThan(-1);
      return position;
    });

    expect(positions).toEqual([...positions].sort((a, b) => a - b));
    expect(markup.indexOf('<header')).toBeLessThan(positions[0]);
    expect(markup.lastIndexOf('<footer')).toBeGreaterThan(positions[positions.length - 1]);
  });

  it('keeps sign-in separate from the demo CTA and both preference controls in the header', () => {
    const markup = shell('/');
    const header = markup.slice(markup.indexOf('<header'), markup.indexOf('</header>'));
    const footer = markup.slice(markup.lastIndexOf('<footer'));

    expect(header).toContain('>What you can see</a>');
    expect(header).toContain('>Industries</a>');
    expect(header).toContain('>Ask for Quote</a>');
    expect(header).not.toContain('>Pricing</a>');
    expect(header).toContain('>Sign in</a>');
    expect(header).toContain('>View sample report</a>');
    expect(header).toContain('Switch to dark mode');
    for (const control of ['language', 'theme-toggle']) {
      const marker = `data-locale-ui="${control}"`;
      expect(header.split(marker)).toHaveLength(2);
      expect(footer).not.toContain(marker);
    }
    expect(header).toContain('/demo');

    expect(footer).not.toContain('Switch to dark mode');
    expect(footer).toContain('>Sample report</a>');
    expect(footer).toContain('>Request access</a>');
    expect(footer).toContain('New accounts are by invitation.');
    expect(footer).toContain('>Ask for Quote</a>');
  });

  it('shows Upload, Reconcile and Review with distinct availability states', () => {
    const markup = shell('/');

    for (const title of ['Upload your files', 'Check the amounts', 'Review the differences']) {
      expect(markup).toContain(`>${title}</h3>`);
    }



    expect(markup).toContain('Payment check');
    expect(markup).toContain('Items to review');

    expect(markup).toContain('Job profit check');
    expect(markup).toContain('Available for e-commerce');
    expect(markup).toContain('Freight preview');
  });

  it('describes the two supported workflows without unsupported industry claims', () => {
    const section = render(<IndustriesPage />, '/industries');
    const home = shell('/');

    expect(section).toContain('Built for your business');
    expect(section).toContain('E-commerce sellers');
    expect(section).toContain('Freight forwarders');
    expect(section).toContain('Available');
    expect(section).toContain('Preview');
    expect(section).not.toContain('and more industries');
    expect(section).not.toContain('seller workspace');
    expect(home).not.toContain('Every rupee, reconciled and accounted for.');
    expect(home).not.toMatch(/built for cod/i);
  });

  it('routes the quote CTA to invitation-only onboarding', () => {
    const markup = shell('/');

    expect(markup).toContain('Ask for a quote for your business.');
    expect(markup).toContain('Ask for a Quote');
    expect(markup).toContain('New accounts are by invitation.');
    expect(markup).toContain('We confirm volume and access before setting up your account.');
    expect(markup).toContain('Online requests are not open yet.');
    expect(markup).toContain('You can view the sample report now.');
    expect(markup).not.toContain('Simple plans for e-commerce sellers');
    expect(markup).not.toMatch(/\bPKR\s?(?:0|3,500|7,500)\b/);
    expect(markup).not.toContain('id="demo-plan"');
    expect(markup).not.toContain('Plan of interest');
    expect(markup).toContain('id="ask-for-quote"');
    const quoteSection = markup.slice(markup.indexOf('id="ask-for-quote"'), markup.indexOf('id="faqs"'));
    expect(quoteSection).toContain('href="/#request-demo"');
    expect(quoteSection).toContain('Ask for a Quote');
  });

  it('keeps the demo-request form unavailable without a verified destination', () => {
    const markup = shell('/');

    expect(markup).toContain('Ask for an invitation.');
    expect(markup).toContain('Work email');
    expect(markup).toContain('Company');
    expect(markup).toContain('Monthly volume');
    expect(markup).toContain('Online requests are not open yet.');
    expect(markup).toContain('disabled=""');
    expect(markup).not.toContain('Request sent');
    expect(markup).not.toMatch(/mailto:sales@/i);
    expect(markup).not.toContain('id="demo-plan"');
  });

  it('renders the noindex sample report with provisional labels and source traceability', () => {
    const markup = render(<DemoPage isDark={false} />, '/demo');

    expect(markup).toContain('Sample reconciliation report');
    expect(markup).toContain('Synthetic data');
    expect(markup).toContain('All figures on this page are synthetic sample data');
    expect(markup).toContain('provisional findings, not confirmed losses');
    expect(markup).toContain('SAMPLE-SET-042');
    expect(markup).toContain('settlements.csv');
    expect(markup).toContain('>freight-demo-12-jobs</dd>');
    expect(markup).toContain('>PARTIAL_DATA</dd>');
  });

  it('keeps the published e-commerce and freight figures arithmetically consistent', () => {
    const settlementTotal = settlementStatus.reduce((sum, slice) => sum + slice.amount, 0);
    const findingAmount = findings.reduce((sum, finding) => sum + finding.amount, 0);
    const findingOrders = findings.reduce((sum, finding) => sum + finding.orders, 0);

    expect(ecommerceSettlementSample.map(row => [row.label, row.amount])).toEqual(
      settlementStatus.map(row => [row.label, 'PKR ' + row.amount.toLocaleString('en-US')]),
    );
    expect(sourceTraceSample).toHaveLength(findings.length);
    for (const finding of findings) {
      const trace = sourceTraceSample.find(row => Object.values(finding.evidence ?? {}).includes(row.reference));
      expect(trace?.amount).toBe('PKR ' + finding.amount.toLocaleString('en-US'));
    }
    expect(settlementTotal).toBe(3_520_640);
    expect(findingAmount).toBe(38_240);
    expect(findingOrders).toBe(47);
    expect((273 / 1_425) * 100).toBeCloseTo(19.2, 1);
    expect(1_152 + 273 + 61).toBe(1_486);

    expect(freightSample).toMatchObject({
      fixture: 'freight-demo-12-jobs',
      status: 'PARTIAL_DATA',
      jobs: 12,
      comparableJobs: 9,
      expectedGrossProfit: 'PKR 340,000',
      recordedGrossProfit: 'PKR 190,000',
      netVariance: '−PKR 150,000',
      receivables: 'PKR 250,000',
      payables: 'PKR 67,000',
      findingCount: 15,
    });
  });
});




