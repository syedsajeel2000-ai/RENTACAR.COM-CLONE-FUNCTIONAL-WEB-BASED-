# DriveEase — RentACar.com-Inspired Car Rental Platform

A complete, fully functional car rental web application built as the **CWI Task 36** submission.
Inspired by RentACar.com, it covers the whole rental journey:

**Search → Browse → Filter → Sort → View details → Book → Confirm → Manage bookings**

This is a real application, not a mockup: search, filters, sorting, car details, booking,
confirmation and booking storage all work against a **real database (SQLite)**.

---

## Features

- **Homepage** — professional header + navigation, hero with rental imagery, functional car
  rental search form, featured rental cars, top-rated cars, rental deals, benefits section and footer.
- **Car rental search** — pickup location, rental start date/time, return date/time, with full
  validation (empty location, missing dates, return before start, past dates). Search criteria are
  preserved across navigation.
- **Car listing page** — search summary, number of available cars, filter sidebar, sort controls
  and listing cards showing image, name, brand, type, price, duration, fuel, transmission, seats,
  doors and rating.
- **Filters (all functional)** — car type, price range (min/max), fuel type, brand. Applied
  server-side against the database.
- **Sorting (all functional)** — Recommended, Price: Low to High, Price: High to Low, Best Rated.
- **Car details page** — image gallery, specifications, features, description, ratings/reviews,
  rental information, pickup info, cancellation policy and a working Book Now button.
- **Booking system** — validated customer form (name, email, phone, pickup, dates, special
  requests), live price breakdown (daily rate × days = base, + taxes = total), dynamic rental
  duration, unique confirmation number, and an instant **"Booking Confirmed! 🎉" popup**.
- **Booking storage** — every booking is written to the database and remains available after
  navigation and reload on the My Bookings page.
- **My Bookings & booking details** — list and inspect saved reservations.
- **Deals, Locations, About, Support** pages — all reachable from working navigation.
- **Responsive design** — tested at 320px, 375px, 425px, 768px, 1024px and 1440px+ (hamburger
  menu, stacked search fields, mobile filter drawer, single-column cards, no horizontal overflow).
- **Loading states, error handling and accessibility** — skeleton cards, spinners, clear error
  messages, semantic HTML, labelled forms, keyboard navigation and focus states.

---

## Technologies Used

| Layer | Technology |
| --- | --- |
| Frontend | React 18, TypeScript, Vite, React Router |
| Backend | Node.js, Express |
| Database | SQLite via Node's built-in `node:sqlite` (`DatabaseSync`) |
| Imagery | Self-contained, runtime-generated SVG car illustrations (no external/copyrighted assets) |
| Persistence fallback | localStorage layer that mirrors the API 1:1 when the backend is unreachable |

---

## Project Structure

```
├── shared/                  # Code shared by server + browser
│   ├── cars-seed.js         # Structured car fleet data (26 cars)
│   ├── car-images.js        # Parametric SVG car image generator
│   └── filtering.js         # Pure filter/sort/location helpers
├── server/                  # Backend
│   ├── index.js             # Production server (serves dist/ + /api)
│   ├── app.js               # Express API routes (/api/...)
│   └── db.js                # SQLite schema, seeding, queries
├── src/                     # Frontend
│   ├── components/          # Header, Footer, RentalSearch, CarCard, CarFilters,
│   │                        # CarSort, CarGallery, CarSpecifications, BookingSummary,
│   │                        # BookingConfirmation, Modal, SignInModal, Loading/Error states…
│   ├── context/             # AppContext (search criteria + customer profile)
│   ├── lib/                 # api.ts (data access), fallback.ts, pricing.ts
│   ├── pages/               # Home, Cars, CarDetail, Booking, MyBookings,
│   │                        # BookingDetail, Deals, Locations, About, Support, NotFound
│   ├── App.tsx              # Router
│   ├── main.tsx             # Entry point
│   └── styles.css           # Full responsive stylesheet
├── scripts/smoke-test.mjs   # Automated API test suite (npm test)
└── public/                  # Static assets (favicon)
```

---

## Installation

Requirements: **Node.js ≥ 22.5** (for the built-in `node:sqlite` module).

```bash
# 1. Install dependencies
npm install

# 2. Run the development server (frontend + API + SQLite in one process)
npm run dev
# → http://localhost:5173
```

> On older Node versions that lack `node:sqlite`, the app automatically uses the localStorage
> fallback layer so the UI still fully works.

---

## Environment Variables

Copy `.env.example` to `.env` (optional — sensible defaults exist) and adjust as needed:

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `3000` | Port for the production server (`npm start`) |
| `RAC_DB_PATH` | `server/data/rentacar.db` | Path to the SQLite database file |
| `RAC_SEED_DB` | `true` | Set to `false` to skip auto-seeding an empty database |

---

## Database Setup

The application uses a **real SQLite database** via Node's `node:sqlite` module. No external
database server is required — the file is created and seeded automatically on first boot.

**Tables created automatically:**

- `cars` — id, brand, model, name, type, fuel_type, transmission, seats, doors, luggage,
  price_per_day, rating, review_count, description, features, images, color, availability,
  featured, is_deal, deal_label, deal_price, service_areas.
- `bookings` — booking_id, first_name, last_name, email, phone, car_id, pickup_location,
  rental_start_date, return_date, rental_days, daily_price, base_price, tax_rate, tax_amount,
  total_price, special_requests, booking_status, created_at.
- `searches` — every search performed (location, dates, applied filters, sort preference).
- `customers` — customer profiles captured at sign-in / booking.

**Schema location:** `server/db.js`. The database file is stored at `server/data/rentacar.db`
by default.

**API flow:** the frontend talks to `GET/POST /api/...` endpoints served by Express. All search,
filtering, sorting and booking operations run against the database. If the API is unreachable
(e.g. the static build is opened without the server), a localStorage layer mirrors the same
operations so the UI never breaks — but when the server is running, the database is the source
of truth.

---

## How Car Data Works

All cars live in the database `cars` table. The fleet is seeded from `shared/cars-seed.js`
(26 vehicles across Economy, Compact, Sedan, SUV, Luxury, Van and Convertible; Petrol, Diesel,
Hybrid and Electric). Images are generated at seed time as self-contained SVG data URIs by
`shared/car-images.js` — three views per car (side, front, rear).

- Car listings, details, deals, locations and counts are all retrieved from the database.
- Ratings and review counts are structured data shown everywhere (homepage top-rated section is
  derived from live data, never hardcoded).
- The `homepage` fetches featured cars (`featured=1`), top-rated cars (`topRated=1&sort=rating`)
  and deals (`/api/deals`) from the API.

---

## How Search Works

1. The search form validates pickup location, start date and return date (return must be after
   start; no past dates).
2. On submit the criteria are saved to context (survives navigation/refresh in the same tab) and
   recorded in the `searches` table via `POST /api/searches`.
3. The app navigates to `/cars?location=…&start=…&end=…`; the listing page reads the criteria and
   queries `GET /api/cars?location=…`.
4. Location search matches cars against each car's `service_areas`, so results genuinely change
   by location.
5. Every listing card shows a live total: **daily price × rental days** for the searched range.

---

## How Filters Work

On `/cars`, the sidebar filters — **car type, price range (min/max), fuel type, brand** — update
the query parameters sent to the database (`GET /api/cars`), which applies the filters in SQL.
The results grid, count and facets update automatically. On mobile the filters open in a drawer.
A "Clear Filters" action restores the full set.

---

## How Booking Works

1. **Book Now / Rent Now** on any card or details page opens `/booking/:carId`.
2. The customer form collects first/last name, email, phone, pickup location, start and return
   dates (plus optional special requests), with full validation.
3. The booking summary shows the live breakdown: **daily rate × days = base cost, + 10% taxes
   & fees = total**, all calculated dynamically from the selected dates.
4. **Confirm Booking** calls `POST /api/bookings`, which:
   - re-validates the input,
   - checks the car exists and is available,
   - checks for overlapping confirmed bookings on the same car and dates,
   - calculates the price, generates a **unique confirmation number** (`RAC-YYYY-######`, never
     reused), and inserts the row into the `bookings` table.
5. Only after the database insert succeeds is the **"Booking Confirmed! 🎉" popup** shown with
   the confirmation number, car, pickup, dates, duration, total, customer and status. If the
   save fails, a **"Booking Failed"** popup explains the problem and offers Try Again.
6. The popup's **View My Booking** opens the saved booking; the booking also appears on
   **My Bookings** (`/bookings`) and survives reloads.

---

## Running Locally

```bash
npm install
npm run dev          # development at http://localhost:5173 (API included)
```

Production-style run:

```bash
npm run build        # type-check + build the frontend into dist/
npm start            # serves app + API at http://localhost:3000
```

## Tests

```bash
npm test             # boots the server with a temp DB and runs the full API smoke suite
```

The suite covers: health, fleet listing, location/type/fuel/brand/price filters, price + rating
sorting, featured cars, deals, car detail, search persistence, booking creation with correct
duration & totals, date-overlap rejection, return-before-start rejection, booking retrieval by
id/email, and locations with counts.

## Build

```bash
npm run build        # tsc -b && vite build → dist/
npm run preview      # preview the production build locally
```

## Deploy

The production server (`server/index.js`) is a single Express process that serves the compiled
`dist/` frontend and the `/api` backend (with SQLite) together, so it deploys to any Node host:

```bash
npm install --omit=dev
npm run build
npm start
```

Environment variables (`PORT`, `RAC_DB_PATH`) can be set in the host. To use an external
database service instead, swap the query layer in `server/db.js` for your provider while keeping
the same route signatures — the frontend only talks to the API.

---

## CWI Task 36 Checklist

- ✅ Working car search and filter system
- ✅ Search by pickup location, rental start date, return date
- ✅ Functional booking system with reservation confirmation
- ✅ Select a car → book a car → details stored → confirmation displayed
- ✅ Dynamic database/data layer for car details and user bookings
- ✅ Homepage with car search, featured cars, top-rated cars, rental deals
- ✅ Car listing page with images, prices, rental duration, specifications
- ✅ Car type / price range / fuel type / brand filters
- ✅ Sort by price low-to-high and best-rated
- ✅ Car details page with gallery
- ✅ Functional booking flow with confirmation popup
- ✅ Responsive desktop + mobile design
- ✅ README, .gitignore, LICENSE, .env.example

## License

MIT — see [LICENSE](./LICENSE).
