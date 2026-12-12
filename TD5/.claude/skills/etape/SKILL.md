---
name: etape
description: Réalise une étape du plan de la Boussole 3D (docs/CONCEPTION.md §8) en TDD, puis s'arrête pour validation.
argument-hint: "[numéro de l'étape, 0 à 10]"
disable-model-invocation: true
---

# Étape $0 du plan

Tu réalises **uniquement l'étape $0** du plan de `docs/CONCEPTION.md` §8.

## 1. Préparer (sans écrire de code)

1. Lis `docs/AVANCEMENT.md` (s'il existe). Si l'étape précédente n'est pas marquée « validée »,
   signale-le et demande si l'on continue quand même.
2. Lis la ligne de l'étape $0 dans `docs/CONCEPTION.md` §8, puis seulement les sections utiles
   pour cette étape (§2 fonctionnalités concernées, §5.2 classes concernées, §7.2 cas de test).
   Pour l'étape 0, lis aussi §8.1.
3. Relis `INSTRUCTIONS.md`.
4. Présente-moi le plan en **15 lignes maximum** :
   - fichiers à créer ou modifier (chemins exacts) ;
   - tests prévus (noms en français) ;
   - dépendances npm à installer, s'il y en a ;
   - points où tu hésites.
5. **Attends mon « ok »** avant d'écrire le moindre fichier.

## 2. Réaliser (après mon accord)

Pour chaque classe ou fonction de `domain/` et `application/`, dans cet ordre :

1. Écris le test (AAA, un concept par test) et lance-le : il doit **échouer**.
2. Écris le code minimal qui le fait passer et relance le test.
3. Refactorise si besoin (noms, découpage < 20 lignes), tests toujours verts.

Pour `infrastructure/` et `presentation/` : code mince, sans logique métier, puis vérifie que
`npm run build` passe.

Corrige toute erreur remontée par les hooks (ESLint, typecheck, tests) avant de continuer.

## 3. Clore l'étape

1. Lance `npm run lint`, `npm run typecheck`, `npm test` (et `npm run coverage` si l'étape
   touche `domain/` ou `application/`). Tout doit être vert.
2. Mets à jour `docs/AVANCEMENT.md` : étape $0 → « à valider », liste des fichiers créés,
   résultat des tests, couverture, écarts éventuels avec la conception.
3. Donne-moi un résumé court :
   - ce qui a été fait ;
   - ce que je dois **vérifier à la main** (sur PC avec `?simulate` ou sur le téléphone) ;
   - le message de commit proposé (Conventional Commits, en français).
4. **Arrête-toi.** Ne commence pas l'étape suivante et ne fais pas de commit sans ma demande.
