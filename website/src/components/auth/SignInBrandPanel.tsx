import type { ReactNode } from 'react';
import { ShieldCheck } from 'lucide-react';
import { LogoMark } from '../Logo';

export interface SignInBrandPanelProps {
  eyebrow: string;
  heading: string;
  description: string;
  children?: ReactNode;
}

export function SignInBrandPanel({
  eyebrow,
  heading,
  description,
  children,
}: SignInBrandPanelProps) {
  return (
    <section className="space-y-6">
      <div className="flex items-center gap-2.5">
        <LogoMark size={32} />
        <span className="font-display text-2xl font-bold tracking-tight text-ink">marginovia</span>
      </div>
      <div>
        <p className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-xs font-semibold uppercase tracking-wide text-muted shadow-soft">
          <ShieldCheck className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
          {eyebrow}
        </p>
        <h1 className="mt-4 font-display text-3xl font-semibold leading-tight text-ink sm:text-4xl">
          {heading}
        </h1>
        <p className="mt-3 max-w-xl text-base leading-relaxed text-muted">{description}</p>
        {children}
      </div>
    </section>
  );
}
