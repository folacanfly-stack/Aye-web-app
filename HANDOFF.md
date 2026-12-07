# Handoff: àyè prototype

## What this is
A responsive React prototype for finding venues in Lagos (restaurants, cafés, lounges, photography studios, event spaces). It is a front end only. All data is hard-coded in `src/data.ts`.

## Stack
React 18, TypeScript, Vite, Tailwind config present but most styling is plain CSS in `src/index.css`. Icons from lucide-react. Fonts: Plus Jakarta Sans (headings) and Inter (body) via @fontsource.

## Screens and routing
Hash routing, handled in `src/App.tsx`:
`#explore` (home), `#review`, `#results`, `#saved`, `#profile`, `#aesthetic/<slug>`, `#type/<slug>`, `#venue/<id>`.

| File | Purpose |
| --- | --- |
| `Explore.tsx` | Homepage: hero search, location picker, aesthetics, venue types |
| `Results.tsx`, `Review.tsx` | Search results and the editable "Here's what we understood" step |
| `Aesthetic.tsx`, `TypePage.tsx` | Browse pages with a Filters sheet (price) |
| `VenueDetail.tsx`, `Booking.tsx` | Venue page and the date-request card |
| `Saved.tsx` | Saved venues and the side-by-side comparison |
| `ui.tsx` | Shared pieces: nav, `VenueCard`, `Sheet`, `PriceFilter`, footer |
| `logic.ts`, `data.ts` | Matching and sorting, plus the sample venues, aesthetics and neighbourhoods |

## Design system
- Colours: primary terracotta `#A94F37`, sand `#F2E5D9`, background `#FAF6F0`, text `#352D28`, secondary text `#66564D`. Clay `#D68A66` is decorative only.
- One venue card is used everywhere (photo with a frosted bar for name, price and rating).
- Tokens are CSS variables in `:root` at the top of `src/index.css`. Mobile rules are at the end of that file.

## Product decisions already made
- **Request-based booking.** Venues confirm manually, so there is no time picker. People pick a date and request it.
- **Search goes straight to results.** The review screen is reached from "Edit search".
- **Location** supports Lagos and neighbourhoods (Lekki, Victoria Island, Ikoyi, Gbagada, Yaba, Surulere, Ikeja). Other cities show as "Not yet".
- UI strings use "venue" and the British spelling "neighbourhood".

## Before this can go live
1. **Real data.** Replace `src/data.ts` with a database and an admin way to add and edit venues.
2. **Licensed photos.** The images in `public/img` are placeholders and not cleared for public use.
3. **Booking requests.** "Request to book" only shows a confirmation. It needs to notify the venue and store the request.
4. **Accounts and saved venues.** Saved venues are stored in the browser's localStorage (key `aye-saved`), so they are per device and not tied to an account.
5. **Availability.** Crossed-out dates in the calendar come from sample data. Decide whether to keep them if venues confirm manually.
6. **Hosting and domain.** For example Vercel or Netlify. The app builds to static files with `pnpm build`.
7. **Revenue.** Options discussed: a deposit commission, a venue subscription, or promoted placement. Nothing is built.
8. **Routing.** Hash routing is fine for a prototype. Move to path routes before launch for sharing and search indexing.

## Known open items
- Hero button label: "Search" or something else.
- A Bookings page, if people need to track their requests.
