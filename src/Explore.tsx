import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { ArrowRight, ArrowUpRight, Check, ChevronDown, MapPin, Search } from 'lucide-react';
import { AESTHETICS, PLACES_LIST, VENUES, VENUE_TYPES, img, nairaK } from './data';
import type { Venue, VenueType } from './data';
import { prefsToFilters, results } from './logic';
import { SaveButton } from './ui';

const EXAMPLES = [
  { label: 'Cosy birthday dinner under ₦25k', q: 'Find me a cosy restaurant for my birthday in Lagos, with a budget of ₦25,000 per person.' },
  { label: 'Bright studio for a family shoot', q: 'A bright studio for a family photoshoot this weekend' },
  { label: 'Moody cocktails in Ikoyi', q: 'Somewhere moody for cocktails in Ikoyi tonight' },
];

export function LocationSelect({ city, setCity }: { city: string; setCity: (c: string) => void }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const off = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', off); document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', off); document.removeEventListener('keydown', esc); };
  }, [open]);
  const q = draft.trim().toLowerCase();
  const list = PLACES_LIST.filter((p) => !q || p.label.toLowerCase().includes(q) || p.keys.some((k) => k.includes(q)));
  const first = list[0]?.label;
  const pick = (c: string) => { setCity(c); setDraft(''); setOpen(false); };
  return (
    <div className="loc" ref={box}>
      <button type="button" className="loc-btn" aria-haspopup="listbox" aria-expanded={open} onClick={() => { setDraft(''); setOpen(!open); }}>
        <MapPin size={16} strokeWidth={1.75} aria-hidden />
        <span className="loc-text"><span className="loc-label">Near</span> <span className="loc-city">{city}</span></span>
        <ChevronDown size={14} strokeWidth={2} aria-hidden className="loc-chev" />
      </button>
      {open && (
        <div className="loc-pop">
          <label className="sr-only" htmlFor="loc-input">City or neighbourhood</label>
          <div className="loc-search">
            <Search size={16} aria-hidden />
            <input
              id="loc-input" autoFocus value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Search a city or neighbourhood"
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); if (first) pick(first); else if (draft.trim()) pick(draft.trim()); } }}
            />
          </div>
          <ul role="listbox" aria-label="Suggested locations">
            {list.map((p, i) => {
              const area = p.label.split(',')[0];
              const n = p.group === 'Lagos' ? VENUES.length : p.group === 'Neighbourhoods' ? VENUES.filter((v) => v.area === area).length : 0;
              const head = i === 0 || list[i - 1].group !== p.group;
              return (
                <li key={p.label}>
                  {head && p.group !== 'Lagos' && <p className="loc-group">{p.group === 'Neighbourhoods' ? 'Neighbourhoods' : 'Other cities'}</p>}
                  <button type="button" role="option" aria-selected={p.label === city} className={'loc-opt' + (p.group === 'Lagos' ? ' is-all' : '')} onClick={() => pick(p.label)}>
                    {p.group === 'Lagos' && <span className="loc-opt-ico" aria-hidden><MapPin size={16} /></span>}
                    <span className="loc-opt-text">
                      <b>{p.group === 'Lagos' ? 'Lagos' : p.group === 'Neighbourhoods' ? area : p.label}</b>
                    </span>
                    <span className="loc-opt-meta">{n > 0 ? `${n} venues` : p.group === 'Cities' ? 'Not yet' : ''}</span>
                    {p.label === city && <Check size={16} aria-hidden className="loc-opt-check" />}
                  </button>
                </li>
              );
            })}
            {list.length === 0 && draft.trim() && (
              <li><button type="button" className="loc-opt" onClick={() => pick(draft.trim())}><span className="loc-opt-text"><b>Use “{draft.trim()}”</b></span></button></li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}

export function Explore(props: {
  city: string; setCity: (c: string) => void;
  onSearch: (q: string) => void;
  onAesthetic: (a: string) => void;
  onType: (t: VenueType) => void;
  saved: Set<string>; toggleSave: (v: Venue) => void;
}) {
  const [tab, setTab] = useState<VenueType>(VENUE_TYPES[0].type);
  const [q, setQ] = useState('');
  const [err, setErr] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const ta = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    const el = ta.current; if (!el) return;
    el.style.height = 'auto'; el.style.height = Math.min(el.scrollHeight, 140) + 'px';
  }, [q]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!q.trim()) { setErr(true); ta.current?.focus(); return; }
    props.onSearch(q.trim());
  };
  const shown = showAll ? AESTHETICS : AESTHETICS.filter((a) => a.primary);

  return (
    <main id="main" tabIndex={-1}>
      <section className="hero">
        <div className="hero-frame">
          <div className="hero-media" aria-hidden>
            <img src={img('hero')} alt="" />
            <div className="hero-wash" />
          </div>
          <div className="hero-copy">
            <h1 className="display">Find the right place for your&nbsp;plans.</h1>
            <p className="lede">Discover spaces that match the way you like to celebrate, gather and unwind.</p>
            <form className={'composer' + (err ? ' has-error' : '')} onSubmit={submit} role="search">
              <label htmlFor="q" className="sr-only">Describe the venue you're looking for</label>
              <textarea
                id="q" rows={1} value={q} ref={ta}
                placeholder="Describe the venue you're looking for..."
                aria-invalid={err || undefined}
                onChange={(e) => { setQ(e.target.value); setErr(false); }}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) submit(e); }}
              />
              <div className="composer-bar">
                <LocationSelect city={props.city} setCity={props.setCity} />
                <button className="composer-go" type="submit">Search</button>
              </div>
            </form>
            <div className="tries" aria-label="Example searches">
              {EXAMPLES.map((x) => (
                <button key={x.label} type="button" className="try" onClick={() => { setQ(x.q); setErr(false); document.getElementById('q')?.focus(); }}>{x.label}</button>
              ))}
            </div>
          </div>
          <p className="hero-credit">Eko Skyline Terrace, Lekki</p>
        </div>
      </section>

      <section className="section" aria-labelledby="aes-h">
        <div className="wrap">
          <div className="section-head">
            <div>
              <h2 id="aes-h" className="h2">Explore by aesthetic</h2>
              <p className="muted">Choose a feel to see the venues that match it.</p>
            </div>
            <button type="button" className="link-btn" aria-expanded={showAll} onClick={() => setShowAll(!showAll)}>
              {showAll ? 'Show fewer aesthetics' : 'View all aesthetics'}
            </button>
          </div>
          <div className={'aes-grid' + (showAll ? ' is-all' : '')}>
            {shown.map((a) => {
              return (
                <button key={a.name} type="button" className={'aes' + (a.primary ? '' : ' is-extra')} onClick={() => props.onAesthetic(a.name)} aria-label={`${a.name}: view ${VENUES.filter((v) => v.aesthetics.includes(a.name)).length} venues`}>
                  <span className="aes-media">
                    <img src={img(a.img)} alt="" decoding="async" />
                    <span className="aes-tags" aria-hidden>{a.tags.map((t) => <span key={t} className="aes-tag">{t}</span>)}</span>
                  </span>
                  <span className="aes-body">
                    <span className="aes-name">{a.name}</span>
                    <span className="aes-note">{a.note}</span>
                    <span className="aes-foot">
                      <span className="aes-count">{VENUES.filter((v) => v.aesthetics.includes(a.name)).length} venues</span>
                      <span className="aes-state" aria-hidden>View venues</span>
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section section-white" aria-labelledby="type-h">
        <div className="wrap">
          <div className="section-head">
            <h2 id="type-h" className="h2">Browse by venue type</h2>
          </div>
          <div className="ttabs" role="tablist" aria-label="Venue types">
            {VENUE_TYPES.map((t) => (
              <button key={t.type} type="button" role="tab" id={'tab-' + t.type} aria-selected={tab === t.type} aria-controls="tprev" className={'ttab' + (tab === t.type ? ' is-on' : '')} onClick={() => setTab(t.type)}>
                {t.plural}
              </button>
            ))}
          </div>
          <div className="tprev-head">
            <button type="button" className="ttabs-all" onClick={() => props.onType(tab)} aria-label={`See all ${VENUE_TYPES.find((x) => x.type === tab)?.plural.toLowerCase()}`}>
              See all <ArrowRight size={16} aria-hidden />
            </button>
          </div>
          <TypePreview type={tab} city={props.city} saved={props.saved} toggleSave={props.toggleSave} onOpen={props.onType} />
        </div>
      </section>

    </main>
  );
}

function TypePreview(p: { type: VenueType; city: string; saved: Set<string>; toggleSave: (v: Venue) => void; onOpen: (t: VenueType) => void }) {
  const t = VENUE_TYPES.find((x) => x.type === p.type) ?? VENUE_TYPES[0];
  const all = results(prefsToFilters({ type: p.type }, p.city), 'rating');
  const top = all.slice(0, 4);
  const cityShort = p.city.split(',')[0];
  return (
    <div id="tprev" role="tabpanel" aria-labelledby={'tab-' + p.type} className="tprev" key={p.type}>
      {top.map((v) => (
        <article key={v.id} className="pcard">
          <img src={img(v.img)} alt={`${v.name}, ${v.line.toLowerCase()}`} decoding="async" />
          <div className="pcard-top">
            <span className="pcard-chip"><b>{v.rating.toFixed(1)}</b> sample rating</span>
            <SaveButton saved={p.saved.has(v.id)} onToggle={() => p.toggleSave(v)} name={v.name} />
          </div>
          <div className="pcard-bar">
            <div className="pcard-info">
              <h3 className="pcard-name"><a className="card-link" href={'#venue/' + v.id}>{v.name}</a></h3>
              <p className="pcard-meta">{v.area} · {v.distanceKm} km</p>
            </div>
            <span className="pcard-go" aria-hidden><ArrowUpRight size={18} /></span>
            <p className="pcard-price"><b>{nairaK(v.priceMin)}–{nairaK(v.priceMax)}</b> <span>per person</span></p>
          </div>
        </article>
      ))}
      {all.length === 0 && <p className="tprev-empty">No sample {t.plural.toLowerCase()} in {cityShort} yet. This prototype only has venues in Lagos.</p>}
    </div>
  );
}
