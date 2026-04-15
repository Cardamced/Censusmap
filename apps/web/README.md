# @censusmaps/web

React frontend application for CensusMaps — Interactive historical census mapping (1836–1936).

## Features

- **Interactive Map**: Leaflet-based map viewer displaying census households
- **Year Slider**: Navigate between available census years (1836–1936)
- **Household Details**: Popup showing family composition and professions
- **Real-time API Integration**: Fetches data from NestJS backend

## Tech Stack

- **React** 18 with Hooks
- **Vite** (build tool & dev server)
- **React-Leaflet** (map integration)
- **TypeScript** (strict mode)
- **Fetch API** (HTTP client)

## Installation

```bash
# Install dependencies (from root)
npm install

# Or from this directory
npm install
```

## Development

```bash
# Start dev server (runs on http://localhost:5173)
npm run dev
```

The dev server proxies `/api` requests to `http://localhost:3000` (NestJS backend).

## Build

```bash
# Build for production
npm run build

# Preview production build
npm run preview
```

## Components

### MapViewer
Displays census households as markers on an interactive map. Fetches data from `/api/census?communeId=X&year=Y`.

```tsx
<MapViewer communeId={45234} year={1911} />
```

### YearSlider
Range slider for selecting census year. Fetches available years from `/api/census/years?communeId=X`.

```tsx
<YearSlider communeId={45234} value={year} onChange={setYear} />
```

### HouseholdPopup
Modal popup showing household member details. Fetches from `/api/census/household/:householdId`.

```tsx
<HouseholdPopup householdId="1911-45234-001" onClose={() => setSelectedHouseholdId(null)} />
```

## API Endpoints Used

- `GET /api/communes/:id` — Fetch commune details (for map center)
- `GET /api/census?communeId=X&year=Y` — List household members
- `GET /api/census/years?communeId=X` — Available years for commune
- `GET /api/census/household/:id` — Household member details

## Type Safety

All API responses are typed via `@censusmaps/shared`:
- `RecensementDto` — Individual census record
- `HouseholdDto` — Household with members
- `HouseholdMemberDto` — Individual household member
- `Coordinates` — Latitude/longitude pair

## Performance Notes

- MapViewer limits results to 500 records per request
- Households are deduplicated by `householdId` to avoid duplicate markers
- YearSlider sorts available years in ascending order
- Fetch requests include error handling and loading states

## Styling

Components use inline CSS for simplicity. Leaflet CSS is imported from the library.

## Environment

The Vite dev server proxies API requests:
```
/api/... → http://localhost:3000/api/...
```

Ensure the NestJS backend is running on port 3000.

## License

CC-BY — Historical census data and mapping tool.
