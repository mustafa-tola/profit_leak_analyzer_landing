import type { ReactNode } from 'react';
import { AlertTriangle, CheckCircle2, Info, Minus, TrendingDown, TrendingUp } from 'lucide-react';
import type { FreightSignalKind, FreightSignalTone } from './freightViewModels';

const TONE_CLASSES: Record<FreightSignalTone, string> = {
  success: 'text-accent-ink',
  error: 'text-danger',
  warning: 'text-warn',
  info: 'text-muted',
};

function SignalIcon({ kind }: { kind: FreightSignalKind }) {
  const className = 'h-4 w-4 shrink-0';
  if (kind === 'up') return <TrendingUp className={className} aria-hidden="true" />;
  if (kind === 'down') return <TrendingDown className={className} aria-hidden="true" />;
  if (kind === 'check') return <CheckCircle2 className={className} aria-hidden="true" />;
  if (kind === 'warning') return <AlertTriangle className={className} aria-hidden="true" />;
  if (kind === 'info') return <Info className={className} aria-hidden="true" />;
  return <Minus className={className} aria-hidden="true" />;
}

export function FreightFinancialSignal({
  kind,
  tone,
  children,
}: {
  kind: FreightSignalKind;
  tone: FreightSignalTone;
  children: ReactNode;
}) {
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${TONE_CLASSES[tone]}`}>
      <SignalIcon kind={kind} />
      <span>{children}</span>
    </span>
  );
}
