import { useState } from 'react';
import type { FormEvent } from 'react';
import { Input } from './ui/Input';
import { Select } from './ui/Select';
import { Button } from './ui/Button';
import { volumeOptions } from '../data/leadForm';
import { pricingTiers } from '../data/pricing';
import type { PlanId } from '../data/pricing';
import { indexedKey, useTranslation } from '../i18n/useTranslation';

type LeadFormProps = { plan: PlanId; onPlanChange: (plan: PlanId) => void };
type Status = 'idle' | 'sending' | 'sent' | 'error';
type Errors = { email?: string; company?: string; workflow?: string; volume?: string };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const endpoint = import.meta.env.VITE_DEMO_REQUEST_ENDPOINT?.trim();
function requestDestination(value?: string) {
  if (!value) return;
  try {
    const url = new URL(value);
    if (url.protocol === 'https:' && !url.username && !url.password) return url.href;
  } catch {
    // Invalid configuration keeps the form disabled.
  }
}
// Booking stays closed until the owner approves both collection and delivery.
const bookingApproved = false;
const REQUEST_ENDPOINT = bookingApproved ? requestDestination(endpoint) : undefined;

export function LeadForm({ plan, onPlanChange }: LeadFormProps) {
  const t = useTranslation();
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [workflow, setWorkflow] = useState('');
  const [volume, setVolume] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>('idle');
  const [submitError, setSubmitError] = useState('');

  const requestAvailable = Boolean(REQUEST_ENDPOINT);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!REQUEST_ENDPOINT) return;

    const next: Errors = {};
    if (!email.trim()) next.email = t('leadForm.validation.emailRequired');
    else if (!EMAIL_PATTERN.test(email.trim())) next.email = t('leadForm.validation.emailInvalid');
    if (!company.trim()) next.company = t('leadForm.validation.companyRequired');
    if (!workflow) next.workflow = t('leadForm.validation.workflowRequired');
    if (!volume) next.volume = t('leadForm.validation.volumeRequired');
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setStatus('sending');
    setSubmitError('');
    try {
      const response = await fetch(REQUEST_ENDPOINT, {
        method: 'POST',
        redirect: 'error',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          company: company.trim(),
          workflow,
          volume,
          plan,
        }),
      });
      if (!response.ok || response.headers.get('content-type')?.includes('text/html')) throw new Error(`Request failed with status ${response.status}`);
      setStatus('sent');
    } catch {
      setStatus('error');
      setSubmitError(t('leadForm.validation.submitError'));
    }
  };

  return (
    <section id="request-demo" aria-labelledby="request-heading" className="border-b border-line bg-canvas py-14 sm:py-18 lg:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-[0.42fr_0.58fr] lg:gap-16">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">{t('leadForm.eyebrow')}</p>
            <h2 id="request-heading" className="mt-4 max-w-md font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              {t('leadForm.title')}
            </h2>
            <p className="mt-5 max-w-md text-[15px] leading-7 text-muted">
              {t('leadForm.description')}
            </p>

            <p className="mt-6 text-xs leading-6 text-muted">
              {t('leadForm.privacyNotice')}
            </p>
          </div>

          <div className="border border-line bg-surface p-6 sm:p-8">
            {status === 'sent' ? (
              <div role="status" aria-live="polite" className="py-8">
                <h3 className="font-display text-xl font-semibold text-ink">{t('leadForm.receivedTitle')}</h3>
                <p className="mt-3 text-sm leading-7 text-muted">
                  {t('leadForm.receivedBody')}
                </p>
                <p className="mt-4 text-sm text-ink">{email}</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div>
                  <h3 className="font-display text-xl font-semibold tracking-tight text-ink">{t('leadForm.detailsTitle')}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted">{t('leadForm.detailsSubtitle')}</p>
                </div>

                {!requestAvailable ? (
                  <div role="status" className="border border-line bg-canvas px-4 py-4 text-sm leading-6 text-muted">
                    <p className="font-medium text-ink">{t('leadForm.closedTitle')}</p>
                    <p className="mt-2">
                      {t('leadForm.closedBeforeLink')}<a href="/demo" className="font-medium text-accent-ink underline underline-offset-4">{t('leadForm.closedLink')}</a>{t('leadForm.closedAfterLink')}
                    </p>
                  </div>
                ) : null}

                <fieldset className="space-y-5" disabled={!requestAvailable}>
                  <Input
                    id="demo-email"
                    label={t('leadForm.fields.email')}
                    type="email"
                    autoComplete="email"
                    required
                    placeholder={t('leadForm.fields.emailPlaceholder')}
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      setErrors((current) => ({ ...current, email: undefined }));
                    }}
                    error={errors.email}
                  />

                  <Input
                    id="demo-company"
                    label={t('leadForm.fields.company')}
                    type="text"
                    autoComplete="organization"
                    required
                    placeholder={t('leadForm.fields.companyPlaceholder')}
                    value={company}
                    onChange={(event) => {
                      setCompany(event.target.value);
                      setErrors((current) => ({ ...current, company: undefined }));
                    }}
                    error={errors.company}
                  />

                  <div className="grid gap-5 sm:grid-cols-2">
                    <Select
                      id="demo-workflow"
                      label={t('leadForm.fields.workflow')}
                      required
                      value={workflow}
                      onChange={(event) => {
                        setWorkflow(event.target.value);
                        setErrors((current) => ({ ...current, workflow: undefined }));
                      }}
                      error={errors.workflow}
                    >
                      <option value="" disabled>{t('leadForm.options.workflowPlaceholder')}</option>
                      <option value="ecommerce">{t('leadForm.options.ecommerce')}</option>
                      <option value="freight">{t('leadForm.options.freight')}</option>
                    </Select>

                    <Select
                      id="demo-volume"
                      label={t('leadForm.fields.volume')}
                      required
                      value={volume}
                      onChange={(event) => {
                        setVolume(event.target.value);
                        setErrors((current) => ({ ...current, volume: undefined }));
                      }}
                      error={errors.volume}
                    >
                      <option value="" disabled>{t('leadForm.options.volumePlaceholder')}</option>
                      {volumeOptions.map((option, index) => (
                        <option key={option} value={option}>{t(indexedKey('leadForm.volumeOptions', index))}</option>
                      ))}
                    </Select>
                  </div>

                  <Select
                    id="demo-plan"
                    label={t('leadForm.fields.plan')}
                    value={plan}
                    onChange={(event) => onPlanChange(event.target.value as PlanId)}
                  >
                    {pricingTiers.map((tier, index) => (
                      <option key={tier.id} value={tier.id}>
                        {t('leadForm.options.planOption', {
                          name: t(indexedKey('pricing.tiers', index, '.name')),
                          price: t(indexedKey('pricing.tiers', index, '.price')),
                        })}
                      </option>
                    ))}
                  </Select>

                  {status === 'error' ? (
                    <p role="alert" className="text-sm text-danger">{submitError}</p>
                  ) : null}

                  <Button type="submit" variant="primary" size="lg" fullWidth disabled={!requestAvailable || status === 'sending'}>
                    {status === 'sending' ? t('leadForm.sending') : t('leadForm.submit')}
                  </Button>
                </fieldset>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
