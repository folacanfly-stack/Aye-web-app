import { useState } from 'react';
import type { ReactNode } from 'react';
import { ChevronDown, SlidersHorizontal, X } from 'lucide-react';
import { AESTHETICS, AREAS, AVAILABILITY, PALETTES, VENUE_TYPES, naira } from './data';
import type { VenueType, Venue } from './data';
import { ATMOSPHERES, FACILITIES, OCCASIONS, SORTS, countActive, describe, emptyFilters, results } from './logic';
import type { Filters, SortKey } from './logic';
import { Pill, Sheet, VenueCard } from './ui';

type SetF = (f: Filters) => void;
const tog = <T,>(arr: T[], x: T) => (arr.includes(x) ? arr.filter((y) => y !== x) : [...arr, x]);

function Group({ title, count, children, defaultOpen }: { title: string; count: number; children: ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(!!defaultOpen);
  const id = 'g-' + title.replace(/\W+/g, '-').toLowerCase();
  return (
    <section className={'fgroup' + (open ? ' is-open' : '')}>
      <h3>
        <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
          <span>{title}</span>
          {count > 0 && <span className="fcount">{count}</span>}
          <ChevronDown size={18} aria-hidden className="chev" />
        </button>
      </h3>
      {open && <div id={id} className="fgroup-body">{children}</div>}
    </section>
  );
}

function Sub({ label, children }: { label: string; children: ReactNode }) {
  return <div className="fsub"><p className="fsub-label">{label}</p>{children}</div>;
}

export function FilterPanel({ f, set }: { f: Filters; set: SetF }) {
  const radio = <K extends keyof Filters>(key: K, opts: { v: Filters[K]; label: string }[]) => (
    <div className="pills">
      {opts.map((o) => <Pill key={o.label} on={f[key] === o.v} onClick={() => set({ ...f, [key]: o.v })}>{o.label}</Pill>)}
    </div>
  );
  return (
    <div className="fpanel">
      <Group title="Venue type and occasion" count={f.types.length + f.occasions.length} defaultOpen>
        <Sub label="Venue type">
          <div className="pills">{VENUE_TYPES.map((t) => <Pill key={t.type} on={f.types.includes(t.type)} onClick={() => set({ ...f, types: tog(f.types, t.type) })}>{t.type}</Pill>)}</div>
        </Sub>
        <Sub label="Occasion">
          <div className="pills">{OCCASIONS.map((o) => <Pill key={o} on={f.occasions.includes(o)} onClick={() => set({ ...f, occasions: tog(f.occasions, o) })}>{o}</Pill>)}</div>
        </Sub>
      </Group>
      <Group title="Location and distance" count={f.areas.length + (f.maxDistance ? 1 : 0)}>
        <Sub label="Neighbourhood">
          <div className="pills">{AREAS.map((a) => <Pill key={a} on={f.areas.includes(a)} onClick={() => set({ ...f, areas: tog(f.areas, a) })}>{a}</Pill>)}</div>
        </Sub>
        <Sub label="Distance from central Lagos">
          {radio('maxDistance', [{ v: null, label: 'Any' }, { v: 5, label: 'Within 5 km' }, { v: 10, label: 'Within 10 km' }, { v: 15, label: 'Within 15 km' }])}
        </Sub>
      </Group>
      <Group title="Budget" count={f.budgetMax ? 1 : 0} defaultOpen>
        <div className="budget">
          <div className="budget-read">
            <span>Up to</span>
            <b>{f.budgetMax ? naira(f.budgetMax) : 'Any amount'}</b>
            <span className="muted">per person</span>
          </div>
          <label className="sr-only" htmlFor="budget">Maximum spend per person</label>
          <input
            id="budget" type="range" min={5000} max={60000} step={2500} value={f.budgetMax ?? 60000}
            style={{ ['--p' as string]: `${(((f.budgetMax ?? 60000) - 5000) / 55000) * 100}%` }}
            onChange={(e) => { const n = +e.target.value; set({ ...f, budgetMax: n >= 60000 ? null : n }); }}
          />
          <div className="budget-scale muted" aria-hidden><span>₦5k</span><span>₦60k+</span></div>
        </div>
      </Group>
      <Group title="Aesthetic and colour palette" count={f.aesthetics.length + f.palettes.length}>
        <Sub label="Aesthetic">
          <div className="pills">{AESTHETICS.map((a) => <Pill key={a.name} on={f.aesthetics.includes(a.name)} onClick={() => set({ ...f, aesthetics: tog(f.aesthetics, a.name) })}>{a.name}</Pill>)}</div>
        </Sub>
        <Sub label="Colour palette">
          <div className="pills">{PALETTES.map((p) => <Pill key={p.name} swatch={p.swatch} on={f.palettes.includes(p.name)} onClick={() => set({ ...f, palettes: tog(f.palettes, p.name) })}>{p.name}</Pill>)}</div>
        </Sub>
      </Group>
      <Group title="Atmosphere" count={f.atmospheres.length} defaultOpen>
        <div className="pills">{ATMOSPHERES.map((a) => <Pill key={a} on={f.atmospheres.includes(a)} onClick={() => set({ ...f, atmospheres: tog(f.atmospheres, a) })}>{a}</Pill>)}</div>
      </Group>
      <Group title="Facilities" count={f.facilities.length}>
        <div className="pills">{FACILITIES.map((a) => <Pill key={a} on={f.facilities.includes(a)} onClick={() => set({ ...f, facilities: tog(f.facilities, a) })}>{a}</Pill>)}</div>
      </Group>
      <Group title="Ratings" count={f.minRating ? 1 : 0}>
        {radio('minRating', [{ v: null, label: 'Any' }, { v: 4, label: '4.0 and up' }, { v: 4.5, label: '4.5 and up' }])}
        <p className="muted small">Ratings in this prototype are fictional.</p>
      </Group>
      <Group title="Availability" count={f.availability ? 1 : 0}>
        {radio('availability', [{ v: null, label: 'Any time' }, ...AVAILABILITY.map((a) => ({ v: a, label: a }))])}
      </Group>
    </div>
  );
}

function chips(f: Filters, set: SetF) {
  const out: { label: string; clear: () => void }[] = [];
  f.types.forEach((t) => out.push({ label: t, clear: () => set({ ...f, types: f.types.filter((x) => x !== t) }) }));
  f.occasions.forEach((t) => out.push({ label: t, clear: () => set({ ...f, occasions: f.occasions.filter((x) => x !== t) }) }));
  f.areas.forEach((t) => out.push({ label: t, clear: () => set({ ...f, areas: f.areas.filter((x) => x !== t) }) }));
  if (f.maxDistance) out.push({ label: `Within ${f.maxDistance} km`, clear: () => set({ ...f, maxDistance: null }) });
  if (f.budgetMax) out.push({ label: `Up to ${naira(f.budgetMax)}`, clear: () => set({ ...f, budgetMax: null }) });
  f.aesthetics.forEach((t) => out.push({ label: t, clear: () => set({ ...f, aesthetics: f.aesthetics.filter((x) => x !== t) }) }));
  f.palettes.forEach((t) => out.push({ label: t, clear: () => set({ ...f, palettes: f.palettes.filter((x) => x !== t) }) }));
  f.atmospheres.forEach((t) => out.push({ label: t, clear: () => set({ ...f, atmospheres: f.atmospheres.filter((x) => x !== t) }) }));
  f.facilities.forEach((t) => out.push({ label: t, clear: () => set({ ...f, facilities: f.facilities.filter((x) => x !== t) }) }));
  if (f.minRating) out.push({ label: `${f.minRating.toFixed(1)} and up`, clear: () => set({ ...f, minRating: null }) });
  if (f.availability) out.push({ label: f.availability, clear: () => set({ ...f, availability: null }) });
  return out;
}

function reasonFor(v: Venue, f: Filters) {
  if (f.budgetMax && v.priceMax <= f.budgetMax) return 'Within budget';
  if (f.occasions.includes('Birthday') && v.facilities.includes('Private room')) return 'Private room';
  return undefined;
}

export function Results(props: {
  f: Filters; setF: SetF; sort: SortKey; setSort: (s: SortKey) => void; query: string;
  saved: Set<string>; toggleSave: (v: Venue) => void; onEdit: () => void; onReset: () => void;
}) {
  const { f, setF, sort } = props;
  const [sheet, setSheet] = useState(false);
  const list = results(f, sort);
  const active = chips(f, setF);
  const n = countActive(f);
  const offCity = f.city !== 'Lagos';

  return (
    <main id="main" tabIndex={-1} className="results">
      <div className="wrap">
        <header className="rhead">
          <div className="rhead-main">
            <h1 className="h1">{describe(f)}</h1>
            {props.query && <p className="rquery muted">From your search: “{props.query}”</p>}
          </div>
          <button type="button" className="btn btn-outline" onClick={props.onEdit}>Edit search</button>
        </header>

        <div className="rbar">
          <div className="chips" aria-label="Active filters">
            {active.map((c) => (
              <button key={c.label} type="button" className="chip" onClick={c.clear} aria-label={`Remove ${c.label}`}>
                {c.label}<X size={14} aria-hidden />
              </button>
            ))}
            {active.length > 1 && <button type="button" className="text-btn" onClick={() => setF({ ...emptyFilters(), city: f.city })}>Clear all</button>}
          </div>
          <div className="rtools">
            <button type="button" className="btn btn-outline only-mobile" onClick={() => setSheet(true)}>
              <SlidersHorizontal size={16} aria-hidden /> Filters{n > 0 && <span className="fcount">{n}</span>}
            </button>
            <label className="sort">
              <span className="muted">Sort</span>
              <select value={sort} onChange={(e) => props.setSort(e.target.value as SortKey)}>
                {SORTS.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
              </select>
              <ChevronDown size={16} aria-hidden />
            </label>
          </div>
        </div>

        <div className="rgrid">
          <aside className="rside" aria-label="Filters">
            <div className="rside-head"><h2>Filters</h2>{n > 0 && <button type="button" className="text-btn" onClick={() => setF({ ...emptyFilters(), city: f.city })}>Reset</button>}</div>
            <FilterPanel f={f} set={setF} />
          </aside>

          <section aria-live="polite" aria-label="Matching venues">
            <p className="rcount"><b>{list.length}</b> {list.length === 1 ? 'venue' : 'venues'} <span className="muted">Sample data for this prototype</span></p>
            {list.length > 0 ? (
              <div className="cards">
                {list.map((v) => (
                  <VenueCard key={v.id} v={v} saved={props.saved.has(v.id)} onToggle={() => props.toggleSave(v)} reason={reasonFor(v, f)} />
                ))}
              </div>
            ) : (
              <div className="empty">
                <h2 className="h3">{offCity ? `No sample venues in ${f.city} yet` : 'No venues match all of these filters'}</h2>
                <p className="muted">{offCity ? 'This prototype only has venues in Lagos.' : 'Remove a filter or raise your budget to see more.'}</p>
                <button type="button" className="btn btn-primary" onClick={offCity ? () => setF({ ...f, city: 'Lagos', areas: [] }) : props.onReset}>
                  {offCity ? 'Search Lagos instead' : 'Clear filters'}
                </button>
              </div>
            )}
          </section>
        </div>
      </div>

      <Sheet
        open={sheet} onClose={() => setSheet(false)} title="Filters"
        footer={<>
          <button type="button" className="text-btn" onClick={() => setF({ ...emptyFilters(), city: f.city })}>Reset</button>
          <button type="button" className="btn btn-primary" onClick={() => setSheet(false)}>Show {list.length} {list.length === 1 ? 'venue' : 'venues'}</button>
        </>}
      >
        <FilterPanel f={f} set={setF} />
      </Sheet>
    </main>
  );
}

export type { VenueType };
