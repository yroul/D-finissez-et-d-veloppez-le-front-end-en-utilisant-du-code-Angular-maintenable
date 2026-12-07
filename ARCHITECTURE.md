# Architecture

## Vue d'ensemble

Cette application Angular 22 affiche des données sur les médailles olympiques (tableau de bord + détail d'un pays) à partir d'un fichier JSON mock local. L'application est en **standalone** (sans `NgModule`) et sépare les pages de route, les composants UI réutilisables, l'accès aux données et les modèles typés, afin de pouvoir remplacer plus tard la source mock par une vraie API REST sans modifier les pages ni les composants.

## Structure des dossiers

```text
src/app/
├── components/
│   ├── header/                  # Titre + indicateurs clés (KPI) réutilisables
│   ├── pie-chart/               # Graphique camembert réutilisable (émet l'id du pays sélectionné)
│   └── line-chart/              # Graphique linéaire réutilisable
├── pages/
│   ├── dashboard/               # Page tableau de bord (route : '')
│   ├── country-detail/          # Page détail pays (route : 'country/:id')
│   └── not-found/               # Page 404
├── models/
│   ├── olympic.ts               # Interface Olympic
│   └── participation.ts         # Interface Participation
├── services/
│   └── data.service.ts          # Point d'accès unique aux données
├── app.config.ts                # Configuration de l'application (providers)
├── app.routes.ts                # Définition des routes
├── app.component.*              # Composant racine (shell avec router-outlet)
```

## Composants et pages

- `HeaderComponent` (`components/header`) : composant d'affichage uniquement. Entrées (`@Input`) : `title` et `dataEntries` (`label`/`value`). Utilisé par les deux pages.
- `PieChartComponent` (`components/pie-chart`) : composant d'affichage de type camembert. Entrée : `slices` (`id`, `name`, `value`). Émet `sliceSelected` avec l'`id` numérique du pays cliqué ; il ne gère pas la navigation.
- `LineChartComponent` (`components/line-chart`) : composant d'affichage de type courbe. Entrée : `points` (`year`, `medals`).
- `DashboardComponent` (`pages/dashboard`) : charge les données via `DataService`, calcule les KPI (nombre de JO, nombre de pays) et le total de médailles par pays, puis transmet les données aux composants enfants. Il navigue vers `country/:id` lorsqu'une part du camembert est sélectionnée.
- `CountryDetailComponent` (`pages/country-detail`) : lit le paramètre de route numérique `id`, charge le pays correspondant via `DataService`, redirige vers la page not-found si l'id est invalide ou inconnu, calcule les KPI (participations, médailles, athlètes) et transmet les données aux composants enfants.
- `NotFoundComponent` (`pages/not-found`) : page de repli pour les routes inconnues ou les id de pays inconnus.

Tous les composants sont standalone et utilisent `ChangeDetectionStrategy.OnPush`.

## Service de données

`DataService` (`services/data.service.ts`, `providedIn: 'root'`) est le seul endroit qui accède aux données :

- `getOlympics(): Observable<Olympic[]>` charge `./assets/mock/olympic.json` via `HttpClient`.
- `getOlympicById(id: number): Observable<Olympic | undefined>` dérive un pays à partir de `getOlympics()`.
- Il conserve un cache en mémoire simple sous forme d'`Observable` partagé (`shareReplay`) pour éviter de refaire la requête lors de la navigation tableau de bord <-> détail.
- En cas d'erreur HTTP, il réinitialise le cache puis propage l'erreur pour que les pages puissent afficher un état d'erreur.

## Flux de données

1. Une page construit son état à partir de `DataService` (dashboard) ou de `route.paramMap` + `switchMap` -> `DataService` (détail pays), puis l'expose sous forme de signaux (`toSignal` / `computed`).
2. `DataService` retourne des données `Olympic` typées depuis le cache ou depuis le JSON mock.
3. La page transforme les données en entrées d'affichage simples (`dataEntries`, `slices`, `points`).
4. Les composants d'affichage rendent l'UI. Une interaction utilisateur sur le graphique émet un événement vers la page, qui gère la navigation.

## Choix de conception

- **Application standalone** : pas de `NgModule` ; le bootstrap et les providers sont déclarés dans `app.config.ts` (`provideRouter`, `provideHttpClient(withXhr())`, etc.).
- **Routes lazy-loadées** : chaque page est chargée via `loadComponent` dans `app.routes.ts`.
- **Service singleton** : une seule instance de `DataService` (`providedIn: 'root'`) pour mutualiser l'accès aux données et le cache.
- **Séparation des responsabilités** : les pages orchestrent (données, navigation, gestion d'erreur) ; les composants affichent uniquement ; le service gère uniquement l'accès aux données.
- **Signaux Angular** : l'état des pages est dérivé avec `toSignal`, `computed` (et `effect` pour la redirection du détail pays), avec `ChangeDetectionStrategy.OnPush`.
- **Injection par `inject()`** : les dépendances sont injectées via la fonction `inject()` plutôt que par le constructeur.
- **Pas de `any` dans le code applicatif** : les données sont typées avec `Olympic` et `Participation`.
- **Route par id** : le détail pays utilise `country/:id` (id numérique) et redirige les id invalides vers not-found.

## Évolution vers une API réelle

Pour connecter une vraie API REST, seul `DataService` devrait changer (remplacer l'URL mock et adapter le mapping si nécessaire). Les pages et composants conservent le même contrat.
