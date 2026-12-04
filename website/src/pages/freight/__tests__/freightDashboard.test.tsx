import { renderToStaticMarkup } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { describe, expect, it } from 'vitest';
import { analyzeSample } from '../../../freight/__tests__/support/fixtures';
import { createInitialFreightState } from '../freightState';
import { FreightDashboardScreen } from '../screens/FreightDashboardScreen';

describe('freight dashboard', () => {
  it('shows portfolio balances and a provisional disclosure for the approved sample', () => {
    const result = analyzeSample();
    expect(result.status).toBe('PARTIAL_DATA');
    if (result.status === 'BLOCKED') throw new Error('Sample analysis blocked');

    const markup = renderToStaticMarkup(
      <StaticRouter location="/app/freight/dashboard">
        <FreightDashboardScreen
          state={{ ...createInitialFreightState(), lastValidResult: result }}
          dispatch={() => undefined}
          onExploreSample={() => undefined}
        />
      </StaticRouter>,
    );
    expect(markup).toMatch(/Outstanding receivables<\/dt><dd[^>]*>PKR 250,000\.00<\/dd>/);
    expect(markup).toMatch(/Outstanding payables<\/dt><dd[^>]*>PKR 67,000\.00<\/dd>/);
    expect(markup).toContain('Provisional totals from accepted records.');
  });
});
