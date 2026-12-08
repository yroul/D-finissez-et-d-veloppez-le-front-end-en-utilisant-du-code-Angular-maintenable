# Analyse projet étape 1

> **Document historique.** Cette note décrit l'état initial du projet et l'architecture cible planifiée avant le refactor Angular 22. Les chemins (`home`, `country`), les contrats et la section migration ne reflètent plus l'application actuelle : voir `README.md` et `ARCHITECTURE.md` pour la documentation à jour.

Aucun composant d'UI, seulement des pages (home, country).

## Problèmes fonctionnels
### Navigation home <-> country (P3 - mauvaise performance sur grand dataset)
Les données sur la home sont téléchargées à chaque fois (car le composant se monte/démonte) -> Un service pour les données règle le problème car c'est un Singleton.

- src/app/pages/home/home.component.ts:22 et src/app/pages/country/country.component.ts:27 : this.http.get<any[]>(this.olympicUrl).subscribe(...) dans chaque ngOnInit.
- URL dupliquée : home.component.ts:12 et country.component.ts:13.


### Pays inexistants : erreur non gérée (P1 - casse l'appli)
Si on tape un nom de pays non géré dans l'URL, on tente quand même le fetch et ça casse.

- src/app/pages/country/country.component.ts:30 : data.find(...) peut retourner undefined.
- src/app/pages/country/country.component.ts:31 :
this.titlePage = selectedCountry.country;
Si selectedCountry est undefined, cela lève Cannot read properties of undefined (reading 'country').
- Le callback d’erreur country.component.ts:42-44 ne gère que les erreurs HTTP, pas cette exception levée dans le next.
- app-routing.module.ts:13-15 accepte n’importe quel countryName ; la route not-found (:17-24) n’est utilisée que pour les chemins inconnus, pas pour un pays inconnu.

### Responsive (P2 - Mauvaise UX pour certains utilisateurs)
En dessous de 230px, cela peut devenir compliqué : le pie chart diminue en taille de manière linéaire, mais pas le header. On se retrouve avec les données du header qui prennent toute la taille disponible et un pie chart probablement impossible à cliquer précisément avec les doigts tellement il est petit.

- src/app/pages/home/home.component.scss : fichier vide (0 octet), aucune règle responsive.
- src/styles.scss:19-24 : .split { display: flex; flex-direction: row; gap: 20px; } sans flex-wrap ni media query.

## Chargement (P2 - Mauvaise UX pour certains utilisateurs)
Pas d'indicateur de chargement si latence réseau.
- Aucun état isLoading.

## Problèmes Techniques

### Subscriptions jamais nettoyées (P1 - perf)
Les `subscribe()` ne sont jamais nettoyés (par exemple dans un `ngOnDestroy` manuellement ou en utilisant `takeUntilDestroyed()`).

- Aucun ngOnDestroy ni takeUntilDestroyed : les classes (home.component.ts:11, country.component.ts:12) n’implémentent que OnInit.
- Pas grave sur le HTTP car ce clos automatiquement après réponse, mais embetant pour le paramMap.

### Header (P1 - maintenabilité)
Le seul composant que je vois clairement comme réutilisable pour l'instant, c'est le header.

```mermaid
classDiagram

    class HeaderDataEntry {
        +String label
        +String|Number value
    }
    class HeaderComponent {
        +String title
        +List~HeaderDataEntry~ dataEntries
    }
    HeaderComponent "1" *-- "0..*" HeaderDataEntry : dataEntries

```

Ce composant est à la fois sur la page home et sur la page country.
- Markup dupliqué : home.component.html:5-17 et country.component.html:3-19 (.center + .split).
- Titre et données propres à chaque page : home.component.ts:17 (titlePage) et country.component.ts:15.


### Testing (P2 - Maintenabilité / DX)
Des tests de base mais qui ne passent pas (mauvais titre attendu) :
```
expect(app.title).toEqual('olympic-games-starter');
```
Pas de test sur les composants.


### Deprecated Angular Version (P2 - Maintenabilité / DX)
Porte ouverte, je ne sais pas si c'est volontaire ou si c'est parce que le cours n'est pas à jour, mais la [V18 n'est plus maintenue](https://versionlog.com/angular/18.0/).

### Pas de Single Responsibility (P1 - Maintenabilité)
Les deux composants home et country font tout : affichage (UI), data fetching.

### Problème de performances potentiel (P1 - Maintenabilité)
Dans les deux composants, les données sont parcourues plusieurs fois. C'est optimisable.
- home.component.ts:26 : data.map(...).flat() puis Set pour les années.
- home.component.ts:27 : data.map(...) pour les pays.
- home.component.ts:29-30 : data.map(...) pour les médailles, puis medals.map(...reduce(...)).
- country.component.ts:32-38 : participations.map(...) quatre fois (entries, years, medals, athletes), plus deux reduce.


### TypeScript pour rien (P3 - DX)
Porte ouverte car c'est mentionné littéralement dans le cours, mais TypeScript pour mettre `any` partout, c'est comme ne pas le mettre. Dans le même ordre d'idée, un petit linter ne ferait pas de mal.

### Taille des composants (P2 - Maintenabilité)
Pas énorme en soi, mais sortir la logique d'accès aux données les ferait grandement maigrir.



### console.log (P3)
Deux instances présentes, c'est vrai, mais qui fonctionnellement ne gênent en rien.
- src/app/pages/home/home.component.ts:24.
- src/app/pages/home/home.component.ts:35.

## Accessibilité (P2)

Via les dev tools de Firefox :
### Contraste
- "Medals per Country"
- "Number of countries"
- "Number of JOs"
### Clavier et étiquette texte
Canvas du pie chart.

## Étape 2 — Architecture cible proposée

### Arborescence cible (Refactor Angular V18)

```text
src/app/
├── components/
│   ├── header/
│   │   ├── header.component.ts        # HeaderComponent : titre + dataEntries (label/value)
│   │   ├── header.component.html
│   │   └── header.component.scss
│   ├── pie-chart/
│   │   ├── pie-chart.component.ts     # PieChartComponent : données/config en entrée, émet le label cliqué
│   │   ├── pie-chart.component.html
│   │   └── pie-chart.component.scss
│   └── line-chart/
│       ├── line-chart.component.ts    # LineChartComponent : years/medals en entrée, pas d'événement
│       ├── line-chart.component.html
│       └── line-chart.component.scss
├── pages/
│   ├── dashboard/
│   │   ├── dashboard.component.ts     # DashboardPage (conteneur de route)
│   │   ├── dashboard.component.html
│   │   └── dashboard.component.scss
│   ├── country-detail/
│   │   ├── country-detail.component.ts # CountryDetailPage (conteneur de route)
│   │   ├── country-detail.component.html
│   │   └── country-detail.component.scss
│   └── not-found/
│       ├── not-found.component.ts      # NotFoundPage
│       ├── not-found.component.html
│       └── not-found.component.scss
├── models/
│   ├── olympic.ts                     # interface Olympic
│   └── participation.ts               # interface Participation
├── services/
│   └── data.service.ts                # DataService (providedIn: 'root', seul accès données)
├── app.component.ts / .html / .scss
├── app-routing.module.ts              # '' -> Dashboard, 'country/:id' -> CountryDetail, '**' -> NotFound
└── app.module.ts
```


### Rôles et responsabilités des dossiers

- `pages/` : pages liées aux routes. Elles récupèrent les données via le service, les transmettent aux composants d’affichage, gèrent la navigation et les cas d’erreur/ID invalide.
- `components/` : composants d’affichage réutilisables. Ils reçoivent les données en entrée et émettent des événements simples si besoin ; ils ne connaissent ni la source des données ni la navigation.
- `services/` : accès aux données.Point unique pour obtenir les données (mock JSON, API REST...).
- `models/` : interfaces TypeScript pour les données (`Olympic`, `Participation`).

### Patterns utilisés 

- **Singleton** : `DataService` est fourni une seule fois dans l’application (`providedIn: 'root'`), donc la même instance est partagée (utile pour le cache). Fonctionnement standard des Framework de ce type (Angular, Spring etc..) les service sont souvent naturellement des Singleton sans qu'on est a gérer quoi que ce soit
- **Séparation des responsabilités** : l’accès aux données est dans le service, l’affichage dans les composants, l’orchestration/navigation dans les pages.
- **Page qui orchestre / composant qui affiche** : la page prépare les données et réagit aux actions ; le composant affiche ce qu’on lui donne.

### Contrats (composants / modèles / service)

- **HeaderComponent** (affichage pur) : entrées `title: string` et `dataEntries` (liste d’entrées `{ label: string; value: string | number }`).
- **PieChartComponent** (`pie-chart`, nom générique) : entrées = données/config du chart (labels pays, valeurs médailles) ; sortie = émet le label (ou l’identifiant) de la part cliquée. Le composant n’effectue pas la navigation : la page reçoit l’événement et décide de la navigation.
- **LineChartComponent** (`line-chart`) : entrées `years: number[]`, `medals: number[]` ; aucun événement de sortie.
- **Modèles** (alignés sur `src/assets/mock/olympic.json` et la spec) :
  - `Participation { id: number; year: number; city: string; medalsCount: number; athleteCount: number }`
  - `Olympic { id: number; country: string; participations: Participation[] }`
- **DataService** (seul point d’accès aux données) :
  - `getOlympics(): Observable<Olympic[]>`
  - `getOlympicById(id: number): Observable<Olympic | undefined>` (l’absence est signalée dans le flux ; la page décide du message/redirect).

### Responsabilités

- **Page** (conteneur de route) : assemble les composants d’affichage, déclenche la récupération via `DataService` (injecté) et transmet les données aux enfants ; gère la navigation et les cas d’erreur / ID invalide. Ne contient ni `HttpClient` ni URL de mock.
- **Composant UI** : affichage pur via entrées/sorties ; ne connaît ni la provenance des données, ni `HttpClient`, ni le `Router`.
- **Service** (`DataService`) : masque la source des données derrière une API stable, gère le cache (évite le double fetch home↔country). Ne formate pas pour l’UI et ne gère pas la navigation


### Migration Angular 22 (AI assisted)

- Refactor d’abord en Angular 18, puis migration.
- Migration par **paliers majeurs** (18 → 19 → … → 22) avec `ng update` pour bénéficier des migrations automatiques du CLI.
- Guide officiel : https://angular.dev/update-guide ; compatibilité versions/Node/TypeScript/rxjs : https://angular.dev/reference/releases.
- Cible “full Angular 22” : standalone (`bootstrapApplication`, `provideRouter`, `provideHttpClient`), nouveau control flow (`@if` / `@for`), `inject()` / `DestroyRef.takeUntilDestroyed()` quand pertinent, retrait de `AppModule` / `AppRoutingModule`.
- **Vérifications à chaque palier** : `ng serve`, `ng build`, `ng test` ; parcours manuel complet (dashboard : données, pie chart, clic → détail ; détail : KPIs, line chart, retour ; ID invalide → not-found/message ; chargement/erreur) ; console navigateur propre.


## Arborescence de l'application (Angular V22)

```mermaid
mindmap
  root((src/app))
    components
      header
        header.component.*
      pie-chart
        pie-char.component.*
      line-chart
        line-chart.component.*
    pages
      dashboard
      country-detail
      not-found
    models
      olympic.ts
      participation.ts
    services
      data.service.ts
    Fichiers racine
      app.routes.ts
      app.config.ts
      app.component.*
```
