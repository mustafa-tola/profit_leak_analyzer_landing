import { renderToStaticMarkup } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { describe, expect, it } from 'vitest';
import { AppShell } from '../../App';
import { LanguageSelector } from '../../components/LanguageSelector';
import { LocaleProvider } from '../LocaleProvider';
import { LOCALES } from '../locales';
import { brand } from '../../data/brand';

function renderHome() {
  return renderToStaticMarkup(
    <StaticRouter location="/">
      <AppShell theme="light" setTheme={() => undefined} isDark={false} />
    </StaticRouter>,
  );
}

describe('language selector and unchanged English content', () => {
  it('lists all seven languages with only approved English selectable', () => {
    const markup = renderToStaticMarkup(
      <LocaleProvider>
        <LanguageSelector />
      </LocaleProvider>,
    );

    expect(markup).toContain('<label for="language-select"');
    expect(markup).toContain('aria-describedby="language-help"');
    expect(markup).toContain('More languages coming soon.');
    for (const locale of LOCALES) {
      expect(markup).toContain(`value="${locale.code}"`);
    }
    expect(markup.match(/<option /g)?.length).toBe(7);
    expect(markup.match(/disabled=""/g)?.length).toBe(4);
    expect(markup).toContain('English</option>');
    expect(markup).not.toMatch(/value="ur"[^>]*>English/);
  });

  it('keeps the approved English landing copy intact in the shared shell', () => {
    const markup = renderHome();

    expect(markup).toContain(brand.hero.heading);
    expect(markup).toContain(brand.hero.body);
    expect(markup).toContain('Real product screen. Figures are examples. Flagged items need review.');
    expect(markup).toContain('A flagged item needs review. It is not a confirmed loss.');
    expect(markup).toContain('New accounts are by invitation.');
    expect(markup).toContain('We confirm volume and access before setting up your account.');
    expect(markup).toContain('Ask for a Quote');
    expect(markup).not.toContain('PKR 3,500');
    expect(markup).toContain('Online requests are not open yet.');
    expect(markup).toContain('id="language-select"');
    expect(markup).not.toContain('اردو');
    expect(markup).not.toContain('سنڌي');
  });
});
