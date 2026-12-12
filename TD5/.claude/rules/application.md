---
paths:
  - "src/application/**/*.ts"
  - "src/ports/**/*.ts"
---

# Règles pour `src/application/` et `src/ports/`

- Les services reçoivent leurs dépendances **par le constructeur**, typées par les interfaces
  de `src/ports/`. Jamais de `new` d'un adaptateur d'infrastructure ici.
- Plus de 3 dépendances → un seul objet `deps` typé.
- Séparer commandes et requêtes : une méthode modifie l'état **ou** renvoie une valeur.
- L'état global passe par `AppStateStore` (`getState()`, `update(partial)`, `subscribe()`) ;
  l'état est immuable (nouvel objet à chaque `update`).
- Boucles cadencées (`DetectionService`, gestes) : le minuteur est injecté
  (ex. `Scheduler` ou `setInterval` passé en paramètre) pour être testé avec `vi.useFakeTimers()`.
- Garde de concurrence : un booléen `inferenceInProgress` empêche deux inférences simultanées.
- Gestes → actions : table `Map<Gesture, Command>`, chaque commande est une classe avec
  `execute(): void`. Pas de `switch`.
- Les ports portent une JSDoc courte : rôle, erreurs levées, garantie « ne renvoie jamais null ».
- Chaque service a ses tests dans `tests/unit/application/` avec les faux de `tests/fakes/`.
  Couverture visée : ≥ 80 %.
