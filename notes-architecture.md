# Analyse projet étape 1
Aucun composant d'UI, seulement des pages (home, country).

## Problèmes fonctionnels
### Navigation home <-> country
Les données sur la home sont téléchargées à chaque fois (car le composant se monte/démonte) -> Un service pour les données règle le problème car c'est un Singleton.

### Pays inexistant : erreur non gérée
Si on tape un nom de pays non géré dans l'URL, on tente quand même le fetch et ça casse.

### Responsive
En dessous de 230px, cela peut devenir compliqué : le pie chart diminue en taille de manière linéaire, mais pas le header. On se retrouve avec les données du header qui prennent toute la taille disponible et un pie chart probablement impossible à cliquer précisément avec les doigts tellement il est petit.

## Chargement
Pas d'indicateur de chargement si latence réseau.

## Problèmes Techniques

### Subscriptions jamais nettoyées
Les `subscribe()` ne sont jamais nettoyés (par exemple dans un `ngOnDestroy` manuellement ou en utilisant `takeUntilDestroyed()`).

### Header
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


### Testing
Des tests de base mais qui ne passent pas (mauvais titre attendu) :
```
expect(app.title).toEqual('olympic-games-starter');
```
Pas de test sur les composants.


### Deprecated Angular Version
Porte ouverte, je ne sais pas si c'est volontaire ou si c'est parce que le cours n'est pas à jour, mais la [V18 n'est plus maintenue](https://versionlog.com/angular/18.0/).

### Pas de Single Responsibility
Les deux composants home et country font tout : affichage (UI), data fetching.

### Problème de performances potentiel
Dans les deux composants, les données sont parcourues plusieurs fois. C'est optimisable.


### TypeScript pour rien
Porte ouverte car c'est mentionné littéralement dans le cours, mais TypeScript pour mettre `any` partout, c'est comme ne pas le mettre. Dans le même ordre d'idée, un petit linter ne ferait pas de mal.

### Taille des composants
Pas énorme en soi, mais sortir la logique d'accès aux données les ferait grandement maigrir.



### console.log
Deux instances présentes, c'est vrai, mais qui fonctionnellement ne gênent en rien.


## Accessibilité

Via les dev tools de Firefox :
### Contraste
- "Medals per Country"
- "Number of countries"
- "Number of JOs"
### Clavier et étiquette texte
Canvas du pie chart.
