# OlympicGamesStarter

Angular application that displays Olympic medals data on a dashboard and a country detail page.

## Prerequisites

- Node.js and npm
- Angular CLI (project uses Angular 22)

Install dependencies:

```bash
npm install
```

## Run

```bash
npm start
# or
ng serve
```

Open `http://localhost:4200/`.

## Build

```bash
npm run build
```

## Test

```bash
npm test -- --watch=false --browsers=ChromeHeadless
```

Unit tests are colocated with the source (`*.spec.ts`) and cover:

- `DataService`: HTTP loading, shared in-memory cache, country lookup and retry after an error.
- Reusable components: `HeaderComponent` inputs, `PieChartComponent` rendering/click/tooltip and `LineChartComponent` rendering/updates.
- Pages: loading, error, empty, not-found and ready states, KPI values, chart inputs and grid slot classes.
- Routing: lazy-loaded pages, invalid country ids, unknown route redirect and back navigation via `RouterTestingHarness`.

Shared fixtures and chart test helpers live in `src/app/testing/`.

## Project structure

```text
src/app/
  components/   # Reusable UI components (header, pie chart, line chart)
  pages/        # Route pages (dashboard, country-detail, not-found)
  services/     # Data access (DataService)
  models/       # TypeScript interfaces (Olympic, Participation)
  testing/      # Shared test fixtures and Chart.js helpers
```

## Main decisions

- **Data access centralized in `DataService`** (`services/data.service.ts`): pages/components never call `HttpClient` and contain no hardcoded data.
- **Typed models** (`models/`): `Olympic` and `Participation` interfaces, no `any` in app code.
- **Simple responsibilities**: pages orchestrate data + navigation; components display inputs and emit UI events.
- **Routing**: dashboard at `/`, country detail at `/country/:id` (numeric id). Invalid or unknown ids display an inline error message on the detail page with a back button; unknown routes redirect to `not-found`.
- **Data ordering & charts**: dashboard countries are sorted by medal count, country detail timeline points are sorted chronologically by year, and the pie chart uses a custom hover tooltip.
- **Responsive layout**: PicoCSS styling paired with a shared 4/8/12-column CSS grid (`.page-grid` in `src/styles.scss`: vertical stack on mobile `<= 767px`, full-width chart on tablet `768px–1199px`, side-by-side header and chart on desktop `>= 1200px`) and fluid Chart.js canvas sizing (`maintainAspectRatio: false`).
- **Cache**: `DataService` keeps a simple in-memory cache to avoid refetching when navigating between pages.

## Limitations

- **Mock data only**: data is read statically from `src/assets/mock/olympic.json` without server persistence or pagination.
- **Chart accessibility**: Chart.js renders onto `<canvas>` elements (`role="img"` and `aria-label` are set, but individual pie slices are not keyboard-navigable).
- **Fixed pie palette**: `PieChartComponent` defines 6 slice colors; additional countries in a larger dataset would need an expanded or generated palette.
- **Responsive testing**: mobile/tablet/desktop behaviour is guarded by DOM/CSS contract assertions (grid classes, chart wrapper and Chart.js options), not by real viewport rendering; visual end-to-end checks remain manual.

## Documentation

- `notes-architecture.md`: initial project analysis and historical migration notes (legacy, kept for context).
- `ARCHITECTURE.md`: implemented architecture and data flow.
