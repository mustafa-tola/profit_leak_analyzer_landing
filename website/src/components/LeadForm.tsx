import { useState } from 'react';
import type { FormEvent } from 'react';
import { Input } from './ui/Input';
import { Select } from './ui/Select';
import { Button } from './ui/Button';
import { demoExpectations, volumeOptions } from '../data/leadForm';
import { pricingTiers } from '../data/pricing';
import type { PlanId } from '../data/pricing';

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
    if (!email.trim()) next.email = 'Enter your work email.';
    else if (!EMAIL_PATTERN.test(email.trim())) next.email = 'Enter a valid email address.';
    if (!company.trim()) next.company = 'Enter your company name.';
    if (!workflow) next.workflow = 'Select a workflow.';
    if (!volume) next.volume = 'Select your monthly transaction volume.';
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
      setSubmitError('The request could not be sent. Try again or contact the project owner directly.');
    }
  };

  return (
    <section id="request-demo" aria-labelledby="request-heading" className="border-t border-line bg-surface py-10 sm:py-14 lg:py-20">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <div className="grid gap-6 sm:gap-9 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-accent-ink">Demo request</p>
            <h2 id="request-heading" className="mt-4 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              Request an invitation
            </h2>
            <p className="mt-4 max-w-md text-base leading-relaxed text-muted">
              New accounts are invitation-only. You can review the sample without signing in.
            </p>

            <h3 className="mt-8 text-sm font-semibold text-ink">What happens after a verified request</h3>
            <ol className="mt-4 space-y-3 text-sm leading-relaxed text-muted">
              {demoExpectations.map((item, index) => (
                <li key={item} className="flex gap-3">
                  <span className="font-semibold tabular-nums text-accent-ink" aria-hidden="true">0{index + 1}</span>
                  <span>{item}</span>
                </li>
              ))}
            </ol>
            <p className="mt-6 text-xs leading-relaxed text-muted">
              Please leave financial records and customer details out of your request.
            </p>
          </div>

          <div className="border border-line bg-canvas p-6 sm:p-8">
            {status === 'sent' ? (
              <div role="status" aria-live="polite" className="py-8">
                <h3 className="font-display text-xl font-semibold text-ink">Request sent</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  Your request was accepted by the configured destination. The steps listed alongside this form describe
                  what happens next.
                </p>
                <p className="mt-4 text-sm text-ink">{email}</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div className={requestAvailable ? undefined : 'hidden sm:block'}>
                  <h3 className="font-display text-xl font-semibold text-ink">Business details</h3>
                  <p className="mt-1 text-sm text-muted">Requesting a demo does not create an account.</p>
                </div>

                {!requestAvailable ? (
                  <p role="status" className="border-l-2 border-warn bg-warn-soft/50 px-4 py-3 text-sm leading-relaxed text-warn">
                    Demo requests are temporarily unavailable. You can still{' '}
                    <a href="/demo" className="underline">explore the sample report</a> without sharing any details.
                  </p>
                ) : null}

                <fieldset className={requestAvailable ? 'space-y-5' : 'hidden space-y-5 sm:block'} disabled={!requestAvailable}>
                  <Input
                    id="demo-email"
                    label="Work email"
                    type="email"
                    autoComplete="email"
                    required
                    disabled={!requestAvailable}
                    placeholder="you@yourbusiness.pk"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      setErrors((current) => ({ ...current, email: undefined }));
                    }}
                    error={errors.email}
                  />

                  <Input
                    id="demo-company"
                    label="Company"
                    type="text"
                    autoComplete="organization"
                    required
                    disabled={!requestAvailable}
                    placeholder="Company name"
                    value={company}
                    onChange={(event) => {
                      setCompany(event.target.value);
                      setErrors((current) => ({ ...current, company: undefined }));
                    }}
                    error={errors.company}
                  />

                  <Select
                    id="demo-workflow"
                    label="Workflow"
                    required
                    disabled={!requestAvailable}
                    value={workflow}
                    onChange={(event) => {
                      setWorkflow(event.target.value);
                      setErrors((current) => ({ ...current, workflow: undefined }));
                    }}
                    error={errors.workflow}
                  >
                    <option value="" disabled>Select a workflow</option>
                    <option value="ecommerce">E-commerce settlement reconciliation</option>
                    <option value="freight">Freight forwarding preview</option>
                  </Select>

                  <Select
                    id="demo-volume"
                    label="Monthly transaction volume"
                    required
                    disabled={!requestAvailable}
                    value={volume}
                    onChange={(event) => {
                      setVolume(event.target.value);
                      setErrors((current) => ({ ...current, volume: undefined }));
                    }}
                    error={errors.volume}
                  >
                    <option value="" disabled>Select a range</option>
                    {volumeOptions.map((option) => (
                      <option key={option} value={option}>{option}</option>
                    ))}
                  </Select>

                  <Select
                    id="demo-plan"
                    label="Plan of interest"
                    disabled={!requestAvailable}
                    value={plan}
                    onChange={(event) => onPlanChange(event.target.value as PlanId)}
                  >
                    {pricingTiers.map((tier) => (
                      <option key={tier.id} value={tier.id}>{tier.name} — {tier.price}</option>
                    ))}
                  </Select>

                  {status === 'error' ? (
                    <p role="alert" className="text-sm text-danger">{submitError}</p>
                  ) : null}

                  <Button type="submit" variant="primary" size="lg" fullWidth disabled={!requestAvailable || status === 'sending'}>
                    {status === 'sending' ? 'Sending request…' : 'Request a demo'}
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
