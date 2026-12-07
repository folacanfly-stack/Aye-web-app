import { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronLeft, SlidersHorizontal } from 'lucide-react';
import { AESTHETICS, img } from './data';
import type { Venue } from './data';
import { SORTS, prefsToFilters, results } from './logic';
import type { SortKey } from './logic';
import { PriceFilter, Sheet, VenueCard, inBand } from './ui';

export const aesSlug = (name: string) => name.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const aesFromSlug = (slug: string) => AESTHETICS.find((a) => aesSlug(a.name) === slug);

export function Aesthetic(props: {
  name: string;
  city: string;
  sort: SortKey; setSort: (s: SortKey) => void;
  saved: Set<string>; toggleSave: (v: Venue) => void;
  onSwitch: (name: string) => void;
  onBack: () => void;
  onRefine: (name: string) => void;
}) {
  const a = AESTHETICS.find((x) => x.name === props.name) ?? AESTHETICS[0];
  const f = prefsToFilters({ aesthetic: [a.name] }, props.city);
  const [band, setBand] = useState<number | null>(null);
  const [sheet, setSheet] = useState(false);
  const all = results(f, props.sort);
  const list = all.filter((v) => inBand(v, band));
  const cityShort = props.city.split(',')[0];
  const rail = useRef<HTMLDivElement>(null);

  // keep the active aesthetic in view on the switcher
  useEffect(() => {
    const el = rail.current?.querySelector<HTMLElement>('.aswitch.is-on');
    el?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  }, [a.name]);

  return (
    <main id="main" tabIndex={-1} className="apage">
      <div className="wrap">
        <button type="button" className="back-btn" onClick={props.onBack}><ChevronLeft size={18} aria-hidden /> Explore</button>

        <nav className="aswitch-rail" ref={rail} aria-label="Switch aesthetic">
          {AESTHETICS.map((x) => {
            const on = x.name === a.name;
            return (
              <button key={x.name} type="button" className={'aswitch' + (on ? ' is-on' : '')} aria-current={on ? 'page' : undefined} onClick={() => props.onSwitch(x.name)}>
                <img src={img(x.img)} alt="" />
                <span>{x.name}</span>
              </button>
            );
          })}
        </nav>

        <header key={a.name} className="abanner">
          <div className="abanner-copy">
            <div className="aes-tags abanner-tags">{a.tags.map((t) => <span key={t} className="aes-tag">{t}</span>)}</div>
            <h1 className="abanner-title">{a.name}</h1>
            <p className="abanner-note">{a.note}</p>
          </div>
        </header>

        <div className="abar">
          <p className="rcount"><b>{list.length}</b> {list.length === 1 ? 'venue' : 'venues'} in {cityShort} <span className="muted">Sample data for this prototype</span></p>
          <div className="abar-actions">
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setSheet(true)}>
              <SlidersHorizontal size={16} aria-hidden /> Filters{band !== null && <span className="fcount">1</span>}
            </button>
            <label className="sort">
              <span className="muted">Sort</span>
              <select value={props.sort} onChange={(e) => props.setSort(e.target.value as SortKey)}>
                {SORTS.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
              </select>
              <ChevronDown size={16} aria-hidden />
            </label>
          </div>
        </div>

        <section key={a.name + props.sort} className="agrid-wrap" aria-live="polite" aria-label={`${a.name} venues`}>
          {list.length > 0 ? (
            <div className="cards cards-saved">
              {list.map((v) => (
                <VenueCard key={v.id} v={v} saved={props.saved.has(v.id)} onToggle={() => props.toggleSave(v)} />
              ))}
            </div>
          ) : all.length > 0 ? (
            <div className="empty">
              <h2 className="h3">No venues in this price range</h2>
              <p className="muted">Try a different range to see more {a.name.toLowerCase()} venues.</p>
              <button type="button" className="btn btn-primary" onClick={() => setBand(null)}>Show any price</button>
            </div>
          ) : (
            <div className="empty">
              <h2 className="h3">No {a.name.toLowerCase()} venues in {cityShort} yet</h2>
              <p className="muted">There are no sample venues here yet. Try another aesthetic above, or widen your location to Lagos on the homepage.</p>
            </div>
          )}
        </section>
      </div>

      <Sheet
        open={sheet} onClose={() => setSheet(false)} title="Filters"
        footer={<>
          <button type="button" className="text-btn" onClick={() => setBand(null)}>Reset</button>
          <button type="button" className="btn btn-primary" onClick={() => setSheet(false)}>Show {list.length} {list.length === 1 ? 'venue' : 'venues'}</button>
        </>}
      >
        <PriceFilter band={band} onChange={setBand} />
        <p className="fsheet-more">Need budget, area, occasion or facilities? <button type="button" className="text-btn" onClick={() => props.onRefine(a.name)}>More filters</button></p>
      </Sheet>
    </main>
  );
}
