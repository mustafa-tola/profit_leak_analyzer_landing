import { renderToStaticMarkup } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { describe, expect, it } from 'vitest';
import { Hero } from '../../components/Hero';
import { IndustriesSection } from '../../components/IndustriesSection';
import { IndustriesPage } from '../IndustriesPage';
import { brand } from '../../data/brand';

function render(node: React.ReactElement, location = '/') {
  return renderToStaticMarkup(<StaticRouter location={location}>{node}</StaticRouter>);
}

describe('marketing rebrand', () => {
  it('positions the hero for B2B and B2C businesses', () => {
    const markup = render(<Hero />, '/');

    expect(markup).toContain('B2B and B2C');
    expect(markup).toContain(brand.hero.heading);
    expect(markup).not.toMatch(/cash-on-delivery sellers/i);
    expect(markup).not.toMatch(/built for cod/i);
  });

  it('presents e-commerce and freight as equal tracks', () => {
    const markup = render(<IndustriesSection />, '/');

    expect(markup).toContain('E-commerce sellers');
    expect(markup).toContain('Freight forwarders');
    expect(markup).toContain('href="/app"');
    expect(markup).toContain('href="/app/freight"');
    expect(markup).toContain('Preview');
  });

  it('describes both workspaces on the industries page without seller-only wording', () => {
    const markup = render(<IndustriesPage />, '/industries');

    expect(markup).toContain('Built for your business');
    expect(markup).toContain('Open e-commerce workspace');
    expect(markup).toContain('Open freight preview');
    expect(markup).not.toMatch(/seller workspace/i);
  });
});
