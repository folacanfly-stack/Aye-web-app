import { useCallback, useEffect, useRef, useState } from 'react';
import { AESTHETICS, VENUES, VENUE_TYPES } from './data';
import type { Venue, VenueType } from './data';
import type { Filters, Prefs, SortKey, Span } from './logic';
import { emptyFilters, parseQuery, prefsToFilters } from './logic';
import { Footer, Nav, Toast } from './ui';
import type { View } from './ui';
import { Explore } from './Explore';
import { Review } from './Review';
import { Results } from './Results';
import { Profile, Saved } from './Saved';
import { Aesthetic, aesFromSlug, aesSlug } from './Aesthetic';
import { TypePage, typeFromSlug, typeSlug } from './TypePage';
import { VenueDetail } from './VenueDetail';

const VIEWS: View[] = ['explore', 'review', 'results', 'saved', 'profile'];
const aesFromHash = () => {
  const m = window.location.hash.match(/^#aesthetic\/(.+)$/);
  return m ? aesFromSlug(m[1])?.name ?? null : null;
};
const typeFromHash = (): VenueType | null => {
  const m = window.location.hash.match(/^#type\/(.+)$/);
  return m ? typeFromSlug(m[1])?.type ?? null : null;
};
const venueFromHash = () => {
  const m = window.location.hash.match(/^#venue\/(.+)$/);
  return m ? VENUES.find((x) => x.id === m[1]) ?? null : null;
};
const fromHash = (): View => {
  if (venueFromHash()) return 'venue';
  if (aesFromHash()) return 'aesthetic';
  if (typeFromHash()) return 'type';
  const h = window.location.hash.slice(1) as View;
  return VIEWS.includes(h) ? h : 'explore';
};

const loadSaved = (): Set<string> => {
  try { return new Set(JSON.parse(localStorage.getItem('aye-saved') || '[]')); } catch { return new Set(); }
};

export default function App() {
  const [view, setView] = useState<View>(() => {
    const v = fromHash();
    return v === 'review' || v === 'results' ? 'explore' : v; // no state to restore on a cold load
  });
  const [city, setCity] = useState('Lagos, Nigeria');
  const [query, setQuery] = useState('');
  const [spans, setSpans] = useState<Span[]>([]);
  const [prefs, setPrefs] = useState<Prefs>({});
  const [filters, setFilters] = useState<Filters>(emptyFilters());
  const [sort, setSort] = useState<SortKey>('match');
  const [saved, setSaved] = useState<Set<string>>(loadSaved);
  const [toast, setToast] = useState<string | null>(null);
  const [vtype, setVtype] = useState<VenueType>(() => typeFromHash() ?? 'Restaurant');
  const origin = useRef<string>(window.location.hash.startsWith('#venue/') ? 'explore' : window.location.hash.slice(1) || 'explore');
  const [vid, setVid] = useState<string | null>(() => venueFromHash()?.id ?? null);
  const [aes, setAes] = useState<string>(() => aesFromHash() ?? 'Warm minimal');
  const timer = useRef<number>();
  const hasSearch = useRef(false);

  const go = useCallback((v: View, hash: string = v) => {
    setView(v);
    if (window.location.hash.slice(1) !== hash) window.location.hash = hash;
    window.scrollTo({ top: 0 });
    requestAnimationFrame(() => document.querySelector<HTMLElement>('#main')?.focus({ preventScroll: true }));
  }, []);

  useEffect(() => {
    const on = () => {
      const v = fromHash();
      const an = aesFromHash();
      if (an) setAes(an);
      const tn = typeFromHash();
      if (tn) setVtype(tn);
      const vn = venueFromHash();
      setVid(vn?.id ?? null);
      const h = window.location.hash.slice(1);
      if (!vn) origin.current = h || 'explore';
      // review/results need a search behind them
      setView((cur) => {
        if (cur !== v) window.scrollTo({ top: 0 });
        return (v === 'review' || v === 'results') && !hasSearch.current ? 'explore' : v;
      });
    };
    window.addEventListener('popstate', on);
    window.addEventListener('hashchange', on);
    return () => { window.removeEventListener('popstate', on); window.removeEventListener('hashchange', on); };
  }, []);

  useEffect(() => { try { localStorage.setItem('aye-saved', JSON.stringify([...saved])); } catch { /* storage unavailable */ } }, [saved]);

  const say = (m: string) => {
    setToast(m); window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToast(null), 2200);
  };

  const toggleSave = (v: Venue) => {
    setSaved((s) => {
      const n = new Set(s);
      if (n.has(v.id)) { n.delete(v.id); say(`Removed ${v.name} from Saved`); } else { n.add(v.id); say(`Saved ${v.name}`); }
      return n;
    });
  };

  const onSearch = (q: string) => {
    const { prefs: p, spans: s } = parseQuery(q);
    hasSearch.current = true;
    setQuery(q); setSpans(s); setPrefs(p); setFilters(prefsToFilters(p, city)); setSort('match'); go('results');
  };
  const onAesthetics = (a: string[]) => {
    hasSearch.current = true;
    setQuery(''); setSpans([]);
    const p: Prefs = { aesthetic: a };
    setPrefs(p); setFilters(prefsToFilters(p, city)); setSort('match'); go('results');
  };
  const originInfo = () => {
    const h = origin.current;
    if (h.startsWith('aesthetic/')) return { hash: h, label: aesFromSlug(h.slice(10))?.name ?? 'Explore' };
    if (h.startsWith('type/')) return { hash: h, label: typeFromSlug(h.slice(5))?.plural ?? 'Explore' };
    if (h === 'results') return { hash: h, label: 'Results' };
    if (h === 'saved') return { hash: h, label: 'Saved' };
    return { hash: 'explore', label: 'Explore' };
  };
  const openAesthetic = (name: string) => { setAes(name); setSort('match'); go('aesthetic', 'aesthetic/' + aesSlug(name)); };
  const switchAesthetic = (name: string) => {
    setAes(name);
    window.history.replaceState(null, '', '#aesthetic/' + aesSlug(name));
  };
  const openType = (t: VenueType) => { setVtype(t); setSort('match'); go('type', 'type/' + typeSlug(t)); };
  const switchType = (t: VenueType) => {
    setVtype(t);
    window.history.replaceState(null, '', '#type/' + typeSlug(t));
  };
  const onType = (t: VenueType) => {
    hasSearch.current = true;
    setQuery(''); setSpans([]);
    const p: Prefs = { type: t };
    setPrefs(p); setFilters(prefsToFilters(p, city)); setSort('match'); go('results');
  };
  const onConfirm = () => { setFilters(prefsToFilters(prefs, city)); setSort('match'); go('results'); };

  return (
    <>
      <a href="#main" className="skip">Skip to content</a>
      <Nav view={view === 'aesthetic' || view === 'type' || view === 'venue' ? 'explore' : view} go={go} savedCount={saved.size} />
      <div key={view} className="view">
        {view === 'explore' && <Explore city={city} setCity={setCity} onSearch={onSearch} onAesthetic={openAesthetic} onType={openType} saved={saved} toggleSave={toggleSave} />}
        {view === 'venue' && vid && VENUES.find((x) => x.id === vid) && (
          <VenueDetail
            key={vid} venue={VENUES.find((x) => x.id === vid)!} origin={originInfo()} saved={saved} toggleSave={toggleSave} say={say}
          />
        )}
        {view === 'type' && (
          <TypePage
            type={vtype} city={city} sort={sort} setSort={setSort} saved={saved} toggleSave={toggleSave}
            onSwitch={switchType} onBack={() => go('explore')} onRefine={onType}
          />
        )}
        {view === 'aesthetic' && (
          <Aesthetic
            name={aes} city={city} sort={sort} setSort={setSort} saved={saved} toggleSave={toggleSave}
            onSwitch={switchAesthetic} onBack={() => go('explore')} onRefine={(n) => onAesthetics([n])}
          />
        )}
        {view === 'review' && (
          <Review query={query} spans={spans} prefs={prefs} setPrefs={setPrefs} city={city} onConfirm={onConfirm} onBack={() => go('results')} />
        )}
        {view === 'results' && (
          <Results
            f={filters} setF={setFilters} sort={sort} setSort={setSort} query={query} saved={saved} toggleSave={toggleSave}
            onEdit={() => go('review')} onReset={() => setFilters({ ...emptyFilters(), city: filters.city })}
          />
        )}
        {view === 'saved' && <Saved saved={saved} toggleSave={toggleSave} onExplore={() => go('explore')} />}
        {view === 'profile' && <Profile city={city} savedCount={saved.size} />}
      </div>
      <Footer onAesthetic={openAesthetic} onType={openType} go={(v) => { go(v); }} city={city} />
      <Toast msg={toast} />
    </>
  );
}
