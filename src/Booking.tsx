import { useEffect, useMemo, useRef, useState } from 'react';
import { Calendar as CalIcon, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, Minus, Plus } from 'lucide-react';
import { nairaK } from './data';
import type { Venue } from './data';

const DAY = 864e5;
const MAX_DAYS = 90;
const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const startOf = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const diffDays = (a: Date, b: Date) => Math.round((startOf(a).getTime() - startOf(b).getTime()) / DAY);
const same = (a: Date, b: Date) => diffDays(a, b) === 0;
const fmt = (d: Date) => d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
const fmtLong = (d: Date) => d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
const monthName = (d: Date) => d.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });

function friendly(d: Date, today: Date) {
  const n = diffDays(d, today);
  if (n === 0) return 'Today';
  if (n === 1) return 'Tomorrow';
  return '';
}

/** Which of the venue's availability windows a date falls into, if any. */
function windowOf(d: Date, today: Date): 'Tonight' | 'This weekend' | 'Next week' | null {
  const n = diffDays(d, today);
  if (n === 0) return 'Tonight';
  const toSunday = (7 - today.getDay()) % 7;
  const dow = d.getDay();
  if (n > 0 && n <= toSunday && (dow === 6 || dow === 0)) return 'This weekend';
  const nextMon = toSunday + 1;
  if (n >= nextMon && n < nextMon + 7) return 'Next week';
  return null;
}

export function Booking({ v, say }: { v: Venue; say: (m: string) => void }) {
  const now = useMemo(() => new Date(), []);
  const today = useMemo(() => startOf(now), [now]);

  const open = (d: Date) => {
    if (diffDays(d, today) < 0 || diffDays(d, today) > MAX_DAYS) return false;
    const w = windowOf(d, today);
    return !w || v.availability.includes(w);
  };

  const firstOpen = useMemo(() => {
    for (let i = 0; i <= MAX_DAYS; i++) {
      const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
      if (open(d)) return d;
    }
    return today;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [v.id]);

  const [date, setDate] = useState<Date>(firstOpen);
  const [guests, setGuests] = useState(2);
  const [calOpen, setCalOpen] = useState(false);
  const [view, setView] = useState<Date>(new Date(firstOpen.getFullYear(), firstOpen.getMonth(), 1));
  const [sent, setSent] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);

  // reset when the venue changes
  useEffect(() => {
    setDate(firstOpen); setView(new Date(firstOpen.getFullYear(), firstOpen.getMonth(), 1)); setCalOpen(false); setSent(false);
  }, [firstOpen]);

  useEffect(() => { setSent(false); }, [date]);

  useEffect(() => {
    if (!calOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setCalOpen(false); trigger.current?.focus(); } };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [calOpen]);

  // calendar grid (Monday first)
  const first = new Date(view.getFullYear(), view.getMonth(), 1);
  const lead = (first.getDay() + 6) % 7;
  const count = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
  const cells: (Date | null)[] = [...Array(lead).fill(null), ...Array.from({ length: count }, (_, i) => new Date(view.getFullYear(), view.getMonth(), i + 1))];
  const canPrev = view.getFullYear() * 12 + view.getMonth() > today.getFullYear() * 12 + today.getMonth();
  const limit = new Date(today.getFullYear(), today.getMonth(), today.getDate() + MAX_DAYS);
  const canNext = view.getFullYear() * 12 + view.getMonth() < limit.getFullYear() * 12 + limit.getMonth();

  const ready = open(date);
  const total = `${nairaK(v.priceMin * guests)}–${nairaK(v.priceMax * guests)}`;
  const tag = friendly(date, today);

  const book = () => {
    setSent(true);
    say(`Request sent to ${v.name} for ${fmt(date)}. Booking isn't connected in this prototype.`);
  };

  return (
    <aside className="vd-book bk" id="vd-book" aria-label="Plan your visit">
      <div className="bk-head">
        <p className="vd-price"><b>{nairaK(v.priceMin)}–{nairaK(v.priceMax)}</b> <span>per person</span></p>
      </div>

      <div className="bk-group">
        <button ref={trigger} type="button" className={'bk-date' + (calOpen ? ' is-open' : '')} aria-expanded={calOpen} aria-controls="bk-cal" onClick={() => setCalOpen(!calOpen)}>
          <span className="bk-ico" aria-hidden><CalIcon size={18} /></span>
          <span className="bk-date-text">
            <small>Date</small>
            <b>{fmt(date)}{tag && <i>{tag}</i>}</b>
          </span>
          <ChevronDown size={18} aria-hidden className="bk-chev" />
        </button>

        {calOpen && (
          <div className="bk-cal" id="bk-cal" role="group" aria-label="Choose a date">
            <div className="bk-cal-head">
              <button type="button" className="bk-nav" aria-label="Previous month" disabled={!canPrev} onClick={() => setView(new Date(view.getFullYear(), view.getMonth() - 1, 1))}><ChevronLeft size={18} /></button>
              <p aria-live="polite">{monthName(view)}</p>
              <button type="button" className="bk-nav" aria-label="Next month" disabled={!canNext} onClick={() => setView(new Date(view.getFullYear(), view.getMonth() + 1, 1))}><ChevronRight size={18} /></button>
            </div>
            <div className="bk-week" aria-hidden>{WEEKDAYS.map((w) => <span key={w}>{w.slice(0, 2)}</span>)}</div>
            <div className="bk-days">
              {cells.map((d, i) => {
                if (!d) return <span key={'e' + i} />;
                const ok = open(d);
                const past = diffDays(d, today) < 0;
                const sel = same(d, date);
                return (
                  <button
                    key={i} type="button" disabled={!ok}
                    className={'bk-day' + (sel ? ' is-sel' : '') + (same(d, today) ? ' is-today' : '') + (!ok && !past ? ' is-off' : '')}
                    aria-pressed={sel}
                    aria-label={fmtLong(d) + (ok ? '' : past ? ', passed' : ', not available')}
                    onClick={() => { setDate(d); setCalOpen(false); trigger.current?.focus(); }}
                  >
                    {d.getDate()}
                  </button>
                );
              })}
            </div>
            <p className="bk-legend"><i aria-hidden /> Crossed-out dates are fully booked</p>
          </div>
        )}

        <div className="bk-guests">
          <span className="bk-label">Guests</span>
          <span className="vd-step">
            <button type="button" aria-label="Fewer guests" onClick={() => setGuests((g) => Math.max(1, g - 1))}><Minus size={16} aria-hidden /></button>
            <output aria-live="polite">{guests}</output>
            <button type="button" aria-label="More guests" onClick={() => setGuests((g) => Math.min(30, g + 1))}><Plus size={16} aria-hidden /></button>
          </span>
        </div>
      </div>

      <div className="bk-sum">
        <p className="bk-sum-top"><span>{fmt(date)}</span><span>{guests} {guests === 1 ? 'guest' : 'guests'}</span></p>
        <p className="bk-sum-total"><span>Estimated spend</span><b>{total}</b></p>
      </div>

      <button type="button" className="btn btn-primary vd-cta" disabled={!ready} onClick={book}>Request to book</button>
      {sent
        ? <p className="bk-sent" role="status"><CheckCircle2 size={16} aria-hidden /> Request noted for {fmt(date)}</p>
        : !ready && <p className="vd-note">Not available on this date. Choose another day.</p>}
      <p className="vd-fine">Sample venue for this prototype. Nothing is booked.</p>
    </aside>
  );
}
