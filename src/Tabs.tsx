import type { ComponentType, ReactNode } from 'react';

export type Tab = {
  sleutel: string;
  href: string;
  label: ReactNode;
  /** Getal in een bolletje achter de naam (bv. iets dat op jou wacht); 0 toont niets. */
  teller?: number;
};

export type TabsProps = {
  tabs: Tab[];
  actief: string;
  /** Naam van de tabrij, voor schermlezers. */
  label: string;
  /** Linkcomponent van de app (bv. next/link); standaard een gewone <a>. */
  link?: ComponentType<{ href: string; className?: string; 'aria-current'?: 'page'; children?: ReactNode }>;
  className?: string;
};

/**
 * Tabs bovenaan een pagina, als links met een onderlijn onder de gekozen tab. Geen 'use client':
 * bruikbaar in een servercomponent.
 */
export function Tabs({ tabs, actief, label, link: Link, className }: TabsProps) {
  return (
    <nav aria-label={label} className={['md-tabs', className].filter(Boolean).join(' ')}>
      {tabs.map(t => {
        const aan = t.sleutel === actief;
        const inhoud = (
          <>
            {t.label}
            {t.teller ? <span className="md-tab-teller">{t.teller}</span> : null}
          </>
        );
        const klasse = aan ? 'md-tab md-tab--actief' : 'md-tab';
        return Link ? (
          <Link key={t.sleutel} href={t.href} className={klasse} aria-current={aan ? 'page' : undefined}>{inhoud}</Link>
        ) : (
          <a key={t.sleutel} href={t.href} className={klasse} aria-current={aan ? 'page' : undefined}>{inhoud}</a>
        );
      })}
    </nav>
  );
}
