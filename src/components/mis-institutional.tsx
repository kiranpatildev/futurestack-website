import Link from 'next/link';
import type { CSSProperties } from 'react';
import { Activity, Archive, ArrowRight, ArrowUpRight, BookOpen, BriefcaseBusiness, ChevronLeft, ChevronRight, CreditCard, DatabaseBackup, GraduationCap, Headset, IdCard, Info, LifeBuoy, MessagesSquare, Network, ServerCog, ShieldCheck } from 'lucide-react';
import { inquiryHref } from '@/data/catalog';
import { misInstitutional, type InstitutionalIcon } from '@/data/mis-institutional';
import { Eyebrow } from './editorial';
import { MisCapabilityController } from './mis-capability-controller';
import './mis-institutional.css';

const icons = {
  shield: ShieldCheck, backup: DatabaseBackup, server: ServerCog, activity: Activity,
  recovery: LifeBuoy, support: Headset, identity: IdCard, credits: GraduationCap,
  archive: Archive, learning: BookOpen, work: BriefcaseBusiness, connected: Network,
  payment: CreditCard, message: MessagesSquare,
} satisfies Record<InstitutionalIcon, typeof ShieldCheck>;

// Reuse in-page symbols instead of duplicating Lucide paths throughout the panels.
function InstitutionalIconTile({ name, size = 21 }: { name: InstitutionalIcon; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true"><use href={`#mis-symbol-${name}`} /></svg>;
}

function Capabilities({ items }: { items: { text: string; hosting: boolean }[] }) {
  const columns = { '--mis-checklist-rows': Math.ceil(items.length / 2) } as CSSProperties;
  return <ul className="mis-institutional-capabilities" style={columns}>{items.map(item => <li key={item.text}>
    <span>{item.text}</span>
  </li>)}</ul>;
}

export function MisInstitutionalSections({ securityOnly = false }: { securityOnly?: boolean }) {
  const { security } = misInstitutional;
  const symbols = securityOnly ? [...new Set(security.cards.map(card => card.icon))] : Object.keys(icons) as InstitutionalIcon[];
  return <div className="mis-institutional">
    <svg width="0" height="0" className="mis-icon-definitions" aria-hidden="true"><defs>{symbols.map(name => {
      const Icon = icons[name];
      return <symbol id={`mis-symbol-${name}`} key={name} viewBox="0 0 24 24"><Icon size={24} aria-hidden="true" /></symbol>;
    })}</defs></svg>
    <MisCapabilityController />
    <noscript><style>{'.mis-capability-panel{display:block;position:static;width:auto;height:auto;min-height:0;max-height:none;margin:24px 0;overflow:visible;transform:none;opacity:1}.mis-panel-content{overflow:visible}.mis-capability-trigger,.mis-panel-close,.mis-panel-actions button{display:none}'}</style></noscript>
    <section id="security-reliability" className="mis-institutional-section" aria-labelledby="mis-security-heading">
      <header className="mis-institutional-intro">
        <div><Eyebrow>{security.eyebrow}</Eyebrow><h2 id="mis-security-heading" className="section-title">{security.heading}</h2></div>
        <div className="mis-institutional-intro-copy"><p>{security.intro}</p><p className="mis-institutional-note">{security.note}</p></div>
      </header>
      <div className="mis-security-grid">{security.cards.map(card => <article className="mis-security-card" key={card.index} aria-labelledby={`mis-security-${card.index}`}>
        <span className="mis-security-icon"><InstitutionalIconTile name={card.icon} /></span>
        <span className="mis-security-index">{card.index}</span>
        <h3 id={`mis-security-${card.index}`}>{card.title}</h3>
        <button type="button" className="mis-capability-trigger" data-mis-open={`mis-panel-${card.index}`}
          aria-label={`${security.detailsLabel} in ${card.title}`}>
          <span className="mis-capability-label">{security.detailsLabel}</span>
          <span className="mis-capability-arrow"><ArrowRight size={16} aria-hidden="true" /></span>
        </button>
      </article>)}</div>
      {security.cards.map((card, index) => {
        const previous = security.cards[(index + security.cards.length - 1) % security.cards.length];
        const next = security.cards[(index + 1) % security.cards.length];
        const mainItems = card.capabilities.filter(item => !item.hosting);
        const hostingItems = card.capabilities.filter(item => item.hosting);
        return <dialog key={card.index} id={`mis-panel-${card.index}`} className="mis-capability-panel" aria-labelledby={`mis-panel-heading-${card.index}`}>
          <header className="mis-panel-header">
            <span className="mis-security-icon"><InstitutionalIconTile name={card.icon} /></span>
            <button type="button" className="mis-panel-close" data-mis-close="" autoFocus aria-label={security.panel.closeLabel}><span aria-hidden="true">×</span></button>
            <h3 id={`mis-panel-heading-${card.index}`}>{card.title}</h3>
            <p className="mis-panel-description">{card.description}</p>
          </header>
          <div className="mis-panel-content">
            <Capabilities items={mainItems} />
            {hostingItems.length > 0 && <section className="mis-panel-hosting" aria-labelledby={`mis-hosting-heading-${card.index}`}>
              <div className="mis-panel-hosting-heading"><Info size={18} aria-hidden="true" /><h4 id={`mis-hosting-heading-${card.index}`}>{security.panel.hostingHeading}</h4></div>
              <p>{security.panel.hostingDescription}</p>
              <Capabilities items={hostingItems} />
            </section>}
          </div>
          <footer className="mis-panel-footer">
            <nav className="mis-panel-actions" aria-label={card.title}>
              <button type="button" data-mis-open={`mis-panel-${previous.index}`} aria-label={`${security.panel.previousLabel}: ${previous.title}`}><ChevronLeft size={18} aria-hidden="true" /></button>
              <span className="mis-security-index">{card.index} / {String(security.cards.length).padStart(2, '0')}</span>
              <button type="button" data-mis-open={`mis-panel-${next.index}`} aria-label={`${security.panel.nextLabel}: ${next.title}`}><ChevronRight size={18} aria-hidden="true" /></button>
            </nav>
            <div className="mis-panel-contact">
              <p>{security.panel.scopeNote}</p>
              <Link href="/contact/?interest=mis-analytics" prefetch={false}>{security.panel.contactLabel}<ArrowUpRight size={16} aria-hidden="true" /></Link>
            </div>
          </footer>
        </dialog>;
      })}
    </section>
    {!securityOnly && <EcosystemAndOperations />}
  </div>;
}

function EcosystemAndOperations() {
  const { ecosystem, operations } = misInstitutional;
  return <>
    <section id="ecosystem" className="mis-institutional-section mis-ecosystem" aria-labelledby="mis-ecosystem-heading">
      <header className="mis-institutional-intro">
        <div><Eyebrow>{ecosystem.eyebrow}</Eyebrow><h2 id="mis-ecosystem-heading" className="section-title">{ecosystem.heading}</h2></div>
        <p className="mis-institutional-intro-copy">{ecosystem.intro}</p>
      </header>
      <div className="mis-ecosystem-groups">{ecosystem.groups.map(group => <article className="mis-ecosystem-group" key={group.label}>
        <header><span className="mis-security-icon"><InstitutionalIconTile name={group.icon} size={20} /></span><h3>{group.label}</h3><small>{group.items.length} {ecosystem.itemsLabel}</small></header>
        <ul>{group.items.map(item => <li key={item.name}><InstitutionalIconTile name={item.icon} size={17} /><span>{item.name}{item.expansion && <small>{item.expansion}</small>}</span></li>)}</ul>
      </article>)}</div>
      <p className="mis-institutional-note"><Info size={16} aria-hidden="true" /><span>{ecosystem.note}</span></p>
    </section>
    <section id="operations" className="mis-institutional-section" aria-labelledby="mis-operations-heading">
      <header className="mis-institutional-intro">
        <div><Eyebrow>{operations.eyebrow}</Eyebrow><h2 id="mis-operations-heading" className="section-title">{operations.heading}</h2></div>
        <p className="mis-institutional-intro-copy">{operations.intro}</p>
      </header>
      <div className="mis-service-targets">
        <dl className="mis-service-metrics">{operations.metrics.map(metric => <div key={metric.value}><dt><InstitutionalIconTile name={metric.icon} size={18} />{metric.caption}</dt><dd>{metric.value}</dd></div>)}</dl>
        <div className="mis-targets-card">
          <h3>{operations.targetsLabel}</h3>
          <table>
            <caption className="sr-only">{operations.targetsLabel}</caption>
            <thead><tr>{operations.columns.map(column => <th scope="col" key={column}>{column}</th>)}</tr></thead>
            {operations.rows.map(group => <tbody key={group.priority}>{group.responses.map((row, index) => <tr key={row.type}>
              {index === 0 && <th scope="rowgroup" rowSpan={group.responses.length}><span className="mis-priority" data-priority={group.priority}>{group.priority}</span></th>}
              <td>{row.type}</td><td>{row.within}</td>
            </tr>)}</tbody>)}
          </table>
          <p className="mis-institutional-note"><Info size={16} aria-hidden="true" /><span>{operations.note}</span></p>
        </div>
      </div>
      <div className="product-walkthrough mis-institutional-cta">
        <div><h3>{operations.cta.heading}</h3><p>{operations.cta.text}</p></div>
        <div className="mis-institutional-actions">
          <Link className="button button-primary" href={inquiryHref('mis-analytics', true)} prefetch={false}>{operations.cta.primaryLabel}<span aria-hidden="true">→</span></Link>
          <Link className="text-link" href="/contact/" prefetch={false}>{operations.cta.secondaryLabel}<span aria-hidden="true">↗</span></Link>
        </div>
      </div>
    </section>
  </>;
}
