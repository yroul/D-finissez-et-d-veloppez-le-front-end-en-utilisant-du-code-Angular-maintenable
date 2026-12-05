# OlympicGamesStarter

Angular application that displays Olympic medals data on a dashboard and a country detail page.

## Prerequisites

- Node.js and npm
- Angular CLI (project uses Angular 18)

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

## Project structure

```text
src/app/
  components/   # Reusable UI components (header, pie chart, line chart)
  pages/        # Route pages (dashboard, country-detail, not-found)
  services/     # Data access (DataService)
  models/       # TypeScript interfaces (Olympic, Participation)
```

## Main decisions

- **Data access centralized in `DataService`** (`services/data.service.ts`): pages/components never call `HttpClient` and contain no hardcoded data.
- **Typed models** (`models/`): `Olympic` and `Participation` interfaces, no `any` in app code.
- **Simple responsibilities**: pages orchestrate data + navigation; components display inputs and emit UI events.
- **Routing**: dashboard at `/`, country detail at `/country/:id` (numeric id). Invalid ids redirect to not-found.
- **Cache**: `DataService` keeps a simple in-memory cache to avoid refetching when navigating between pages.

## Documentation

- `notes-architecture.md`: step 1 analysis + step 2 target architecture and migration notes.
- `ARCHITECTURE.md`: implemented architecture and data flow.
