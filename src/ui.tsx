import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { ArrowUpRight, Bookmark, Compass, MapPin, User, X } from 'lucide-react';
import { AESTHETICS, VENUE_TYPES, img, nairaK } from './data';
import type { Venue, VenueType } from './data';

export type View = 'explore' | 'aesthetic' | 'type' | 'venue' | 'review' | 'results' | 'saved' | 'profile';

export function Nav({ view, go, savedCount }: { view: View; go: (v: View) => void; savedCount: number }) {
  const item = (v: View, label: string, Icon: LucideIcon, extra?: ReactNode) => (
    <a
      href={`#${v}`}
      className={'nav-link' + (view === v || (v === 'explore' && (view === 'review' || view === 'results')) ? ' is-current' : '')}
      aria-current={view === v ? 'page' : undefined}
      onClick={(e) => { e.preventDefault(); go(v); }}
    >
      <Icon size={18} strokeWidth={1.8} aria-hidden className="nav-ico" />
      <span>{label}</span>{extra}
    </a>
  );
  return (
    <header className="nav">
      <div className="wrap nav-inner">
        <a href="#explore" className="logo" onClick={(e) => { e.preventDefault(); go('explore'); }} aria-label="àyè, go to Explore">àyè</a>
        <nav className="nav-links" aria-label="Main">
          {item('explore', 'Explore', Compass)}
          {item('saved', 'Saved', Bookmark, savedCount > 0 ? <span className="nav-count" aria-label={`${savedCount} saved`}>{savedCount}</span> : null)}
          {item('profile', 'Profile', User)}
        </nav>
      </div>
    </header>
  );
}

export function Pill({ on, children, onClick, swatch }: { on: boolean; children: ReactNode; onClick: () => void; swatch?: string[] }) {
  return (
    <button type="button" className={'pill' + (on ? ' is-on' : '')} aria-pressed={on} onClick={onClick}>
      {swatch && (
        <span className="swatch" aria-hidden>
          {swatch.map((c) => <i key={c} style={{ background: c }} />)}
        </span>
      )}
      {children}
    </button>
  );
}

export function SaveButton({ saved, onToggle, name }: { saved: boolean; onToggle: () => void; name: string }) {
  return (
    <button
      type="button"
      className={'save' + (saved ? ' is-saved' : '')}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${name} from saved` : `Save ${name}`}
      onClick={(e) => { e.stopPropagation(); onToggle(); }}
    >
      <Bookmark size={18} strokeWidth={1.75} fill={saved ? 'currentColor' : 'none'} />
    </button>
  );
}

export function VenueCard({ v, saved, onToggle, reason }: { v: Venue; saved: boolean; onToggle: () => void; feature?: boolean; reason?: string }) {
  return (
    <article className="pcard">
      <img src={img(v.img)} alt={`${v.name}, ${v.line.toLowerCase()}`} decoding="async" />
      <div className="pcard-top">
        <span className="pcard-chip"><b>{v.rating.toFixed(1)}</b> sample rating</span>
        <SaveButton saved={saved} onToggle={onToggle} name={v.name} />
      </div>
      {reason && <span className="pcard-reason">{reason}</span>}
      <div className="pcard-bar">
        <div className="pcard-info">
          <h3 className="pcard-name"><a className="card-link" href={'#venue/' + v.id}>{v.name}</a></h3>
          <p className="pcard-meta">{v.type} in {v.area} · {v.distanceKm} km</p>
        </div>
        <span className="pcard-go" aria-hidden><ArrowUpRight size={18} /></span>
        <p className="pcard-price"><b>{nairaK(v.priceMin)}–{nairaK(v.priceMax)}</b> <span>per person</span></p>
      </div>
    </article>
  );
}

export function Sheet({ open, onClose, title, children, footer }: { open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; prev?.focus?.(); };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="sheet-layer" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} ref={ref} onClick={(e) => e.stopPropagation()}>
        <div className="sheet-grip" aria-hidden />
        <div className="sheet-head">
          <h2>{title}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close"><X size={20} /></button>
        </div>
        <div className="sheet-body">{children}</div>
        {footer && <div className="sheet-foot">{footer}</div>}
      </div>
    </div>
  );
}

export function Toast({ msg }: { msg: string | null }) {
  return <div className={'toast' + (msg ? ' is-shown' : '')} role="status" aria-live="polite">{msg}</div>;
}

export function Footer(p: { onAesthetic: (name: string) => void; onType: (t: VenueType) => void; go: (v: View) => void; city: string }) {
  return (
    <footer className="foot">
      <div className="wrap">
        <div className="foot-grid">
          <div className="foot-brand">
            <span className="foot-logo">àyè</span>
            <p className="foot-tag">Find the right place for your plans.</p>
            <p className="foot-city"><MapPin size={15} aria-hidden /> {p.city}</p>
          </div>
          <nav className="foot-col" aria-label="Explore by aesthetic">
            <h2>Aesthetics</h2>
            <ul>{AESTHETICS.filter((a) => a.primary).map((a) => <li key={a.name}><button type="button" onClick={() => p.onAesthetic(a.name)}>{a.name}</button></li>)}</ul>
          </nav>
          <nav className="foot-col" aria-label="Browse by venue type">
            <h2>Venue types</h2>
            <ul>{VENUE_TYPES.map((t) => <li key={t.type}><button type="button" onClick={() => p.onType(t.type)}>{t.plural}</button></li>)}</ul>
          </nav>
          <nav className="foot-col" aria-label="Your account">
            <h2>Your space</h2>
            <ul>
              <li><button type="button" onClick={() => p.go('explore')}>Explore</button></li>
              <li><button type="button" onClick={() => p.go('saved')}>Saved venues</button></li>
              <li><button type="button" onClick={() => p.go('profile')}>Profile</button></li>
            </ul>
          </nav>
        </div>
        <div className="foot-base">
          <span>© 2026 àyè</span>
          <p>Prototype for review. Venue names, photos, prices and ratings are sample content, not real businesses.</p>
        </div>
        <div className="foot-mark" aria-hidden>àyè</div>
      </div>
    </footer>
  );
}

export const PRICE_BANDS: { label: string; min: number; max: number }[] = [
  { label: 'Under ₦10k', min: 0, max: 9999 },
  { label: '₦10k–₦20k', min: 10000, max: 19999 },
  { label: '₦20k–₦35k', min: 20000, max: 34999 },
  { label: '₦35k and up', min: 35000, max: Infinity },
];
export const inBand = (v: Venue, band: number | null) => band === null || (v.priceMin >= PRICE_BANDS[band].min && v.priceMin <= PRICE_BANDS[band].max);

export function PriceFilter({ band, onChange }: { band: number | null; onChange: (b: number | null) => void }) {
  return (
    <div className="pricebar" role="group" aria-label="Price per person">
      <span className="pricebar-label">Price per person</span>
      <div className="pricebar-pills">
        <Pill on={band === null} onClick={() => onChange(null)}>Any price</Pill>
        {PRICE_BANDS.map((b, i) => <Pill key={b.label} on={band === i} onClick={() => onChange(band === i ? null : i)}>{b.label}</Pill>)}
      </div>
    </div>
  );
}
