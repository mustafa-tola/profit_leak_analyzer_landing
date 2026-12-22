import type { ReactNode } from 'react';

type SectionHeaderProps = {
  id: string;
  title: string;
  description: string;
  eyebrow?: string;
  onDark?: boolean;
  aside?: ReactNode;
};

export function SectionHeader({ id, title, description, eyebrow, onDark = false, aside }: SectionHeaderProps) {
  return (
    <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        {eyebrow ? (
          <p className={`text-[11px] font-semibold uppercase tracking-[0.16em] ${onDark ? 'text-white/60' : 'text-muted'}`}>
            {eyebrow}
          </p>
        ) : null}
        <h2
          id={id}
          className={`mt-4 font-display text-3xl font-semibold tracking-tight sm:text-4xl ${onDark ? 'text-white' : 'text-ink'}`}
        >
          {title}
        </h2>
        <p className={`mt-4 text-[15px] leading-7 sm:text-base ${onDark ? 'text-white/75' : 'text-muted'}`}>
          {description}
        </p>
      </div>
      {aside ? <div className="shrink-0">{aside}</div> : null}
    </div>
  );
}
