---
paths:
  - "tests/**/*.ts"
---

# Règles pour les tests (Vitest)

- Structure **Arrange / Act / Assert** visible (commentaires `// Arrange`, `// Act`, `// Assert`).
- **Un concept par test.** Le nom décrit le comportement attendu, en français :
  `it("renvoie +20° pour aller de 350° à 10° en passant par le nord", …)`.
- F.I.R.S.T. : aucun accès au réseau, à la caméra, aux capteurs ni à un vrai modèle IA.
  Utilise les faux de `tests/fakes/` (`FakeOrientationSensor`, `FakeObjectDetector`…).
- Temps : `vi.useFakeTimers()` et `vi.advanceTimersByTime()`, jamais de vraie attente.
- Comparaisons de flottants : `toBeCloseTo(valeur, décimales)` ; distances avec une tolérance
  en pourcentage.
- Données de gestes (21 points de la main) : fixtures JSON dans `tests/fixtures/`.
- Pas de `it.skip`, `it.only` ni de test commenté dans le code livré.
- Le code de test suit les mêmes règles de propreté que le code de production
  (noms clairs, fonctions courtes, pas de duplication : fabriques de test si besoin).
