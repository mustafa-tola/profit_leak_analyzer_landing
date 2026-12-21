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
      setSubmitError('The request could not be sent. Please try again later.');
    }
  };

  return (
    <section id="request-demo" aria-labelledby="request-heading" className="border-b border-line bg-canvas py-14 sm:py-18 lg:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-[0.42fr_0.58fr] lg:gap-16">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">Request access</p>
            <h2 id="request-heading" className="mt-4 max-w-md font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              Ask for an invitation.
            </h2>
            <p className="mt-5 max-w-md text-[15px] leading-7 text-muted">
              New accounts are onboarded by invitation. If you want to review the product first, the sample report is open.
            </p>

            <div className="mt-8 border-t border-line pt-6">
              <h3 className="text-sm font-semibold text-ink">What happens next</h3>
              <ol className="mt-4 space-y-4 text-sm leading-6 text-muted">
                {demoExpectations.map((item, index) => (
                  <li key={item} className="grid grid-cols-[2rem_minmax(0,1fr)] gap-3">
                    <span className="font-display tabular-nums text-muted" aria-hidden="true">0{index + 1}</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ol>
            </div>
            <p className="mt-6 text-xs leading-6 text-muted">
              Do not include customer records, settlement files, or account passwords in this form.
            </p>
          </div>

          <div className="border border-line bg-surface p-6 sm:p-8">
            {status === 'sent' ? (
              <div role="status" aria-live="polite" className="py-8">
                <h3 className="font-display text-xl font-semibold text-ink">Request received</h3>
                <p className="mt-3 text-sm leading-7 text-muted">
                  Your request was sent. We will use the details you provided to confirm the workflow and next steps.
                </p>
                <p className="mt-4 text-sm text-ink">{email}</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div>
                  <h3 className="font-display text-xl font-semibold tracking-tight text-ink">Business details</h3>
                  <p className="mt-2 text-sm leading-6 text-muted">This request does not create an account.</p>
                </div>

                {!requestAvailable ? (
                  <div role="status" className="border border-line bg-canvas px-4 py-4 text-sm leading-6 text-muted">
                    <p className="font-medium text-ink">Online requests are not open yet.</p>
                    <p className="mt-2">
                      You can still review the <a href="/demo" className="font-medium text-accent-ink underline underline-offset-4">sample report</a> now. When invitations open, this form will send requests directly.
                    </p>
                  </div>
                ) : null}

                <fieldset className="space-y-5" disabled={!requestAvailable}>
                  <Input
                    id="demo-email"
                    label="Work email"
                    type="email"
                    autoComplete="email"
                    required
                    placeholder="name@company.com"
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
                    placeholder="Company name"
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
                      label="Workflow"
                      required
                      value={workflow}
                      onChange={(event) => {
                        setWorkflow(event.target.value);
                        setErrors((current) => ({ ...current, workflow: undefined }));
                      }}
                      error={errors.workflow}
                    >
                      <option value="" disabled>Select a workflow</option>
                      <option value="ecommerce">E-commerce settlement reconciliation</option>
                      <option value="freight">Freight forwarding (preview)</option>
                    </Select>

                    <Select
                      id="demo-volume"
                      label="Monthly volume"
                      required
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
                  </div>

                  <Select
                    id="demo-plan"
                    label="Plan of interest"
                    value={plan}
                    onChange={(event) => onPlanChange(event.target.value as PlanId)}
                  >
                    {pricingTiers.map((tier) => (
                      <option key={tier.id} value={tier.id}>{tier.name} - {tier.price} / month</option>
                    ))}
                  </Select>

                  {status === 'error' ? (
                    <p role="alert" className="text-sm text-danger">{submitError}</p>
                  ) : null}

                  <Button type="submit" variant="primary" size="lg" fullWidth disabled={!requestAvailable || status === 'sending'}>
                    {status === 'sending' ? 'Sending request...' : 'Request access'}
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
