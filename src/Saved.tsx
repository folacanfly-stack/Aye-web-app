import { VENUES, nairaK, AESTHETICS } from './data';
import type { Venue } from './data';
import { VenueCard } from './ui';

export function Saved({ saved, toggleSave, onExplore }: { saved: Set<string>; toggleSave: (v: Venue) => void; onExplore: () => void }) {
  const list = VENUES.filter((v) => saved.has(v.id));
  const rows: [string, (v: Venue) => string][] = [
    ['Type', (v) => v.type],
    ['Neighbourhood', (v) => `${v.area}, ${v.distanceKm} km`],
    ['Spend per person', (v) => `${nairaK(v.priceMin)}–${nairaK(v.priceMax)}`],
    ['Sample rating', (v) => v.rating.toFixed(1)],
    ['Atmosphere', (v) => v.atmosphere.join(', ')],
    ['Good for', (v) => v.occasions.slice(0, 3).join(', ')],
    ['Facilities', (v) => v.facilities.slice(0, 4).join(', ')],
  ];
  return (
    <main id="main" tabIndex={-1} className="saved">
      <div className="wrap">
        <header className="rhead">
          <div className="rhead-main">
            <h1 className="h1">Saved venues</h1>
            <p className="muted">{list.length ? 'Compare the venues you’ve saved side by side.' : 'Venues you save will appear here, ready to compare.'}</p>
          </div>
        </header>
        {list.length === 0 ? (
          <div className="empty">
            <h2 className="h3">Nothing saved yet</h2>
            <p className="muted">Select the bookmark on any venue to keep it here.</p>
            <button type="button" className="btn btn-primary" onClick={onExplore}>Explore venues</button>
          </div>
        ) : (
          <>
            {list.length > 1 && (
              <div className="compare" role="region" aria-label="Comparison" tabIndex={0}>
                <table>
                  <thead>
                    <tr><td /> {list.map((v) => <th key={v.id} scope="col">{v.name}</th>)}</tr>
                  </thead>
                  <tbody>
                    {rows.map(([label, fn]) => (
                      <tr key={label}><th scope="row">{label}</th>{list.map((v) => <td key={v.id}>{fn(v)}</td>)}</tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <div className="cards cards-saved">
              {list.map((v) => <VenueCard key={v.id} v={v} saved onToggle={() => toggleSave(v)} />)}
            </div>
          </>
        )}
      </div>
    </main>
  );
}

export function Profile({ city, savedCount }: { city: string; savedCount: number }) {
  return (
    <main id="main" tabIndex={-1} className="profile">
      <div className="wrap profile-grid">
        <div>
          <h1 className="h1">Profile</h1>
          <p className="muted">Your taste helps us rank venues. This is a prototype, so changes aren’t kept.</p>
        </div>
        <dl className="prefs plain">
          <div className="pref-row"><dt className="pref-label">Home city</dt><dd className="pref-value">{city}</dd></div>
          <div className="pref-row"><dt className="pref-label">Saved venues</dt><dd className="pref-value">{savedCount}</dd></div>
          <div className="pref-row"><dt className="pref-label">Aesthetics you like</dt><dd className="pref-value">{AESTHETICS.slice(0, 2).map((a) => a.name).join(', ')}</dd></div>
          <div className="pref-row"><dt className="pref-label">Usual budget</dt><dd className="pref-value">₦15,000 to ₦30,000 per person</dd></div>
        </dl>
      </div>
    </main>
  );
}
