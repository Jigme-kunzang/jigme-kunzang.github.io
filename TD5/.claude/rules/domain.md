---
paths:
  - "src/domain/**/*.ts"
---

# Règles pour `src/domain/`

- Code **pur** : aucun import de `three`, `ml5`, `@tensorflow/*`, `leaflet`, ni de `window`,
  `document`, `navigator`, `Date.now()` ou `Math.random()`. Le temps et l'aléatoire sont passés
  en paramètre.
- Seuls imports autorisés : `src/domain/**` et `src/shared/**`.
- Objets valeur **immuables** : propriétés `readonly`, constructeur privé + fabrique statique
  qui valide (`GeoPosition.of(lat, lon)` lève une erreur si la latitude sort de [-90, 90]).
- Une fonction pure par calcul (`normalizeDegrees`, `shortestAngularDifference`,
  `haversineDistance`, `initialBearing`, `directionOf`…).
- Angles : degrés dans l'API publique, normalisés dans `[0, 360)`.
- Chaque fichier de `src/domain/` a son test dans `tests/unit/domain/` au même chemin.
- Couverture visée : ≥ 90 %. Teste les bords : 0°, 359°, 360°, valeurs négatives, passage par le nord.
