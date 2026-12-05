# Architecture

## Overview

This Angular 18 application displays Olympic medals data (dashboard + country detail) from a local mock JSON file. The structure separates route pages, reusable UI components, data access, and typed models so the data source can later be replaced by a real REST API without changing the pages or components.

## Folder structure

```text
src/app/
├── components/
│   ├── header/                  # Reusable title + KPI entries
│   ├── pie-chart/               # Reusable pie chart (emits selected country label)
│   └── line-chart/              # Reusable line chart
├── pages/
│   ├── dashboard/               # Dashboard page (route: '')
│   ├── country-detail/          # Country detail page (route: 'country/:id')
│   └── not-found/               # Not found page
├── models/
│   ├── olympic.ts               # Olympic interface
│   └── participation.ts         # Participation interface
├── services/
│   └── data.service.ts          # Single data access point
├── app-routing.module.ts
├── app.module.ts
└── app.component.*
```

## Components and pages

- `HeaderComponent` (`components/header`): display-only component. Inputs: `title` and `dataEntries` (`label`/`value`). Used by both pages.
- `PieChartComponent` (`components/pie-chart`): display-only chart component. Inputs: `labels` and `values`. Emits `sliceSelected` with the clicked country label; it does not navigate.
- `LineChartComponent` (`components/line-chart`): display-only chart component. Inputs: `years` and `medals`.
- `DashboardComponent` (`pages/dashboard`): loads Olympics through `DataService`, computes KPIs (number of JOs, number of countries) and medals totals per country, passes data to child components, and navigates to `country/:id` when a slice is selected.
- `CountryDetailComponent` (`pages/country-detail`): reads the numeric `id` route parameter, loads one country through `DataService`, redirects to not-found for invalid/unknown ids, computes KPIs (entries, medals, athletes), and passes data to child components.
- `NotFoundComponent` (`pages/not-found`): fallback page for unknown routes or unknown country ids.

## Data service

`DataService` (`services/data.service.ts`, `providedIn: 'root'`) is the only place that accesses data:

- `getOlympics(): Observable<Olympic[]>` loads `./assets/mock/olympic.json` via `HttpClient`.
- `getOlympicById(id: number): Observable<Olympic | undefined>` derives one country from `getOlympics()`.
- It keeps a simple in-memory cache (`cachedOlympics`) to avoid refetching when navigating dashboard <-> country detail.
- On HTTP error it clears the cache and propagates the error so pages can display an error state.

## Data flow

1. A page subscribes to `DataService` (dashboard) or to `route.paramMap` + `switchMap` -> `DataService` (country detail).
2. `DataService` returns typed `Olympic` data from cache or from the mock JSON.
3. The page transforms data into simple view inputs (`dataEntries`, chart labels/values).
4. Display components render the UI. User chart interaction emits an event back to the page, which handles navigation.

## Design decisions

- **Singleton service**: one shared `DataService` instance (`providedIn: 'root'`) for shared data access/cache.
- **Separation of responsibilities**: pages orchestrate/navigation/error handling; components only display; service only handles data access.
- **No `any` in app code**: data is typed with `Olympic` and `Participation`.
- **Route by id**: country detail uses `country/:id` (numeric id) and redirects invalid ids to not-found.

## API-ready / next step

To connect a real REST API, only `DataService` should change (replace the mock URL and adapt mapping if needed). Pages/components keep the same contract.

Planned next step (separate commit): migrate Angular 18 to Angular 22 (standalone, new control flow, `inject()`), as documented in `notes-architecture.md`.
