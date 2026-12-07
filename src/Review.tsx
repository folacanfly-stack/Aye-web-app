import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { ArrowLeft, Plus, X } from 'lucide-react';
import { AESTHETICS, AREAS, AVAILABILITY, VENUE_TYPES, img, naira } from './data';
import { ATMOSPHERES, FACILITIES, OCCASIONS, PREF_LABELS, PREF_ORDER, prefsToFilters, results } from './logic';
import type { PrefKey, Prefs, Span } from './logic';
import { Pill } from './ui';

const isSet = (p: Prefs, k: PrefKey) => {
  const v = p[k];
  return Array.isArray(v) ? v.length > 0 : v !== undefined && v !== '';
};

export function valueText(p: Prefs, k: PrefKey): string {
  const v = p[k];
  if (k === 'budget' && typeof v === 'number') return `Up to ${naira(v)}`;
  if (k === 'groupSize' && typeof v === 'number') return `${v} ${v === 1 ? 'person' : 'people'}`;
  if (Array.isArray(v)) return v.join(', ');
  return String(v ?? '');
}

function Editor({ k, prefs, set }: { k: PrefKey; prefs: Prefs; set: (p: Prefs) => void }) {
  const one = (field: PrefKey, opts: string[]) => (
    <div className="pills">
      {opts.map((o) => <Pill key={o} on={prefs[field] === o} onClick={() => set({ ...prefs, [field]: o })}>{o}</Pill>)}
    </div>
  );
  const many = (field: 'aesthetic' | 'facilities', opts: string[]) => {
    const cur = prefs[field] || [];
    return (
      <div className="pills">
        {opts.map((o) => (
          <Pill key={o} on={cur.includes(o)} onClick={() => set({ ...prefs, [field]: cur.includes(o) ? cur.filter((x) => x !== o) : [...cur, o] })}>{o}</Pill>
        ))}
      </div>
    );
  };
  switch (k) {
    case 'type': return one('type', VENUE_TYPES.map((t) => t.type));
    case 'occasion': return one('occasion', OCCASIONS);
    case 'atmosphere': return one('atmosphere', ATMOSPHERES);
    case 'when': return one('when', AVAILABILITY);
    case 'aesthetic': return many('aesthetic', AESTHETICS.map((a) => a.name));
    case 'facilities': return many('facilities', FACILITIES);
    case 'location':
      return (
        <div className="editor-stack">
          <label className="field">
            <span>City or neighbourhood</span>
            <input value={prefs.location || ''} onChange={(e) => set({ ...prefs, location: e.target.value })} />
          </label>
          {one('location', ['Lagos', ...AREAS])}
        </div>
      );
    case 'budget':
      return (
        <div className="editor-stack">
          <label className="field money">
            <span>Most you'd spend per person</span>
            <span className="money-input">
              <i aria-hidden>₦</i>
              <input
                inputMode="numeric" value={prefs.budget ? prefs.budget.toLocaleString('en-NG') : ''}
                onChange={(e) => { const n = parseInt(e.target.value.replace(/\D/g, ''), 10); set({ ...prefs, budget: isNaN(n) ? undefined : n }); }}
              />
            </span>
          </label>
          <div className="pills">
            {[10000, 15000, 25000, 40000, 60000].map((n) => <Pill key={n} on={prefs.budget === n} onClick={() => set({ ...prefs, budget: n })}>{naira(n)}</Pill>)}
          </div>
        </div>
      );
    case 'groupSize': {
      const n = prefs.groupSize || 0;
      return (
        <div className="stepper" role="group" aria-label="Group size">
          <button type="button" className="icon-btn" aria-label="Fewer people" onClick={() => set({ ...prefs, groupSize: Math.max(1, n - 1) })}>−</button>
          <output aria-live="polite">{n || '–'}</output>
          <button type="button" className="icon-btn" aria-label="More people" onClick={() => set({ ...prefs, groupSize: Math.min(300, n + 1 || 2) })}>+</button>
          <span className="muted">people</span>
        </div>
      );
    }
  }
}

export function Review(props: {
  query: string; spans: Span[]; prefs: Prefs; setPrefs: (p: Prefs) => void; city: string;
  onConfirm: () => void; onBack: () => void;
}) {
  const { query, spans, prefs, setPrefs } = props;
  const [open, setOpen] = useState<PrefKey | null>(null);
  const [adding, setAdding] = useState<PrefKey[]>([]);
  const [menu, setMenu] = useState(false);

  const rows = PREF_ORDER.filter((k) => isSet(prefs, k) || adding.includes(k));
  const missing = PREF_ORDER.filter((k) => !rows.includes(k));
  const list = useMemo(() => results(prefsToFilters(prefs, props.city), 'match'), [prefs, props.city]);

  const close = () => {
    if (open && !isSet(prefs, open)) setAdding((a) => a.filter((x) => x !== open));
    setOpen(null);
  };
  const remove = (k: PrefKey) => {
    const n = { ...prefs }; delete n[k]; setPrefs(n);
    setAdding((a) => a.filter((x) => x !== k)); if (open === k) setOpen(null);
  };
  const add = (k: PrefKey) => { setAdding((a) => [...a, k]); setOpen(k); setMenu(false); };

  const sentence = () => {
    const out: ReactNode[] = [];
    let i = 0;
    spans.forEach((s, n) => {
      if (s.start > i) out.push(query.slice(i, s.start));
      const live = isSet(prefs, s.key);
      out.push(
        <button
          key={n} type="button" className={'mark' + (live ? '' : ' is-removed') + (open === s.key ? ' is-active' : '')}
          onClick={() => (live ? setOpen(open === s.key ? null : s.key) : add(s.key))}
          title={live ? `${PREF_LABELS[s.key]}: ${valueText(prefs, s.key)}` : `${PREF_LABELS[s.key]} removed. Select to add it back.`}
        >
          {query.slice(s.start, s.end)}
        </button>,
      );
      i = s.end;
    });
    out.push(query.slice(i));
    return out;
  };

  return (
    <main id="main" tabIndex={-1} className="review">
      <div className="wrap review-grid">
        <div className="review-main">
          <button type="button" className="back" onClick={props.onBack}><ArrowLeft size={16} aria-hidden /> Back to results</button>
          <h1 className="h1">Here's what we understood</h1>
          {query ? (
            <blockquote className="said">
              <span className="said-label">You searched for</span>
              <p>{sentence()}</p>
            </blockquote>
          ) : (
            <p className="lede">You browsed by aesthetic. Add anything else that matters for this visit.</p>
          )}
          <p className="muted note">We've only filled in what you mentioned. Change anything that isn't right, or add more detail if it helps.</p>

          <ul className="prefs" aria-label="Your preferences">
            {rows.map((k) => {
              const editing = open === k;
              return (
                <li key={k} className={'pref' + (editing ? ' is-open' : '')}>
                  <div className="pref-row">
                    <span className="pref-label">{PREF_LABELS[k]}</span>
                    <span className="pref-value">{isSet(prefs, k) ? valueText(prefs, k) : <span className="muted">Choose below</span>}</span>
                    <span className="pref-actions">
                      <button type="button" className="text-btn" aria-expanded={editing} onClick={() => (editing ? close() : setOpen(k))}>
                        {editing ? 'Done' : 'Edit'}
                      </button>
                      <button type="button" className="icon-btn" aria-label={`Remove ${PREF_LABELS[k].toLowerCase()}`} onClick={() => remove(k)}><X size={16} /></button>
                    </span>
                  </div>
                  {editing && <div className="pref-editor"><Editor k={k} prefs={prefs} set={setPrefs} /></div>}
                </li>
              );
            })}
          </ul>

          {missing.length > 0 && (
            <div className="add">
              <button type="button" className="add-btn" aria-expanded={menu} onClick={() => setMenu(!menu)}>
                <Plus size={16} aria-hidden /> Add a preference
              </button>
              {menu && (
                <div className="pills add-menu">
                  {missing.map((k) => <button key={k} type="button" className="pill" onClick={() => add(k)}>{PREF_LABELS[k]}</button>)}
                </div>
              )}
            </div>
          )}

          <div className="review-cta">
            <button type="button" className="btn btn-primary btn-lg" onClick={props.onConfirm} disabled={list.length === 0}>
              Update results
            </button>
            <span className="muted" aria-live="polite">
              {list.length === 0 ? 'No sample venues match yet. Try removing a preference.' : `${list.length} ${list.length === 1 ? 'venue matches' : 'venues match'}`}
            </span>
          </div>
        </div>

        <aside className="review-peek" aria-label="Preview of matching venues">
          <div className="peek-stack">
            {list.slice(0, 3).map((v, n) => (
              <figure key={v.id} className={'peek peek-' + n}>
                <img src={img(v.img)} alt="" />
                <figcaption>{v.name}<span>{v.area}</span></figcaption>
              </figure>
            ))}
            {list.length === 0 && <p className="peek-empty">Nothing matches every preference yet.</p>}
          </div>
        </aside>
      </div>
    </main>
  );
}
