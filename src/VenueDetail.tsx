import {
  Accessibility, ArrowUpRight, Bookmark, Cake, Car, ChevronLeft, DoorClosed, Link2, Music, Shirt, Sun, Trees, Wifi, Zap,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { AESTHETICS, PALETTES, VENUES, img, nairaK } from './data';
import type { Venue } from './data';
import { VenueCard } from './ui';
import { Booking } from './Booking';

export const venueId = (id: string) => 'venue/' + id;

const ICONS: Record<string, LucideIcon> = {
  'Private room': DoorClosed,
  'Outdoor seating': Trees,
  Parking: Car,
  'Live music': Music,
  'Step-free access': Accessibility,
  'Power backup': Zap,
  'Wi-Fi': Wifi,
  'Natural light': Sun,
  'Changing room': Shirt,
  'Cake service': Cake,
};

const lower = (s: string) => s.toLowerCase();
const list = (a: string[]) => (a.length <= 1 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);

export function VenueDetail(props: {
  venue: Venue;
  origin: { label: string; hash: string };
  saved: Set<string>;
  toggleSave: (v: Venue) => void;
  say: (m: string) => void;
}) {
  const v = props.venue;
  const isSaved = props.saved.has(v.id);

  const swatches = v.palette.flatMap((p) => PALETTES.find((x) => x.name === p)?.swatch ?? []);
  const primaryAes = AESTHETICS.find((a) => v.aesthetics.includes(a.name))?.name;
  const similar = VENUES.filter((x) => x.id !== v.id && primaryAes && x.aesthetics.includes(primaryAes)).slice(0, 3);
  const fallback = similar.length < 3 ? VENUES.filter((x) => x.id !== v.id && x.type === v.type && !similar.includes(x)).slice(0, 3 - similar.length) : [];
  const more = [...similar, ...fallback];

  const share = async () => {
    try { await navigator.clipboard.writeText(window.location.href); props.say('Link copied'); } catch { props.say('Copy the link from your address bar'); }
  };

  return (
    <main id="main" tabIndex={-1} className="vdetail">
      <div className="wrap">
        <div className="vd-bar">
          <a className="back-btn" href={'#' + props.origin.hash}><ChevronLeft size={18} aria-hidden /> {props.origin.label}</a>
          <div className="vd-actions">
            <button type="button" className="vd-act" onClick={share}><Link2 size={16} aria-hidden /> <span>Share</span></button>
            <button type="button" className={'vd-act' + (isSaved ? ' is-saved' : '')} aria-pressed={isSaved} onClick={() => props.toggleSave(v)}>
              <Bookmark size={16} aria-hidden fill={isSaved ? 'currentColor' : 'none'} /> <span>{isSaved ? 'Saved' : 'Save'}</span>
            </button>
          </div>
        </div>

        <header className="vd-head">
          <h1 className="vd-title">{v.name}</h1>
          <p className="vd-meta">{v.type} in {v.area} · {v.distanceKm} km away</p>
          <div className="vd-tags">
            <span className="vd-rating" title="Fictional sample rating"><b>{v.rating.toFixed(1)}</b> sample rating</span>
            {v.aesthetics.map((a) => <a key={a} className="vd-tag" href={'#aesthetic/' + a.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}>{a}</a>)}
          </div>
        </header>

        <div className="vd-grid">
          <div className="vd-main">
            <div className="vd-photo"><img src={img(v.img)} alt={`${v.name}, ${lower(v.line)}`} /></div>

            <section className="vd-sec" aria-labelledby="vd-about">
              <h2 id="vd-about">About this venue</h2>
              <p className="vd-lead">{v.line}.</p>
              <p>{v.name} is a {list(v.atmosphere.map(lower))} {lower(v.type)} in {v.area}, {v.distanceKm} km away. It suits {list(v.occasions.map(lower))}.</p>
            </section>

            <section className="vd-sec" aria-labelledby="vd-feel">
              <h2 id="vd-feel">The feel</h2>
              <div className="vd-feel">
                <div className="vd-chips">{v.atmosphere.map((a) => <span key={a} className="vd-chip">{a}</span>)}</div>
                {swatches.length > 0 && (
                  <div className="vd-palette">
                    <div className="vd-swatches" aria-hidden>{swatches.map((c, i) => <i key={i} style={{ background: c }} />)}</div>
                    <span>{list(v.palette)}</span>
                  </div>
                )}
              </div>
            </section>

            <section className="vd-sec" aria-labelledby="vd-good">
              <h2 id="vd-good">Good for</h2>
              <div className="vd-chips">{v.occasions.map((o) => <span key={o} className="vd-chip">{o}</span>)}</div>
            </section>

            <section className="vd-sec" aria-labelledby="vd-fac">
              <h2 id="vd-fac">What&rsquo;s here</h2>
              <ul className="vd-fac">
                {v.facilities.map((f) => {
                  const I = ICONS[f] ?? Sun;
                  return <li key={f}><I size={20} strokeWidth={1.6} aria-hidden /> {f}</li>;
                })}
              </ul>
            </section>
          </div>

          <Booking v={v} say={props.say} />
        </div>

        <div className="vd-mbar">
          <p><b>{nairaK(v.priceMin)}–{nairaK(v.priceMax)}</b> <span>per person</span></p>
          <button type="button" className="btn btn-primary" onClick={() => document.getElementById('vd-book')?.scrollIntoView({ behavior: 'smooth', block: 'center' })}>Plan your visit</button>
        </div>

        {more.length > 0 && (
          <section className="vd-more" aria-labelledby="vd-more-h">
            <div className="vd-more-head">
              <h2 id="vd-more-h">{primaryAes ? `More ${lower(primaryAes)} venues` : `More ${lower(v.type)}s`}</h2>
              {primaryAes && <a className="ttabs-all" href={'#aesthetic/' + primaryAes.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}>See all <ArrowUpRight size={16} aria-hidden /></a>}
            </div>
            <div className="cards cards-saved">
              {more.map((x) => <VenueCard key={x.id} v={x} saved={props.saved.has(x.id)} onToggle={() => props.toggleSave(x)} />)}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
