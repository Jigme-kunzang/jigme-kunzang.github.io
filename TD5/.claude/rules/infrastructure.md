---
paths:
  - "src/infrastructure/**/*.ts"
  - "src/main.ts"
---

# Règles pour `src/infrastructure/` et `src/main.ts`

- Chaque classe **implémente un port** (`implements OrientationSensor`…) et ne contient que
  la traduction entre l'API externe et le port. Aucune logique métier : elle va dans `domain/`.
- Toujours un couple `start()` / `stop()` : `stop()` retire les écouteurs, arrête les pistes
  `MediaStream`, appelle `dispose()` des modèles.
- Transformer les échecs en erreurs de `src/shared/errors/` avec un message en français qui
  explique la solution (refus d'autorisation, capteur absent, modèle non chargé).
- `DeviceOrientationSensor` :
  - iOS : `DeviceOrientationEvent.requestPermission()` (appelé depuis un clic), cap =
    `webkitCompassHeading`, précision = `webkitCompassAccuracy`.
  - Android : événement `deviceorientationabsolute`, cap = `(360 - alpha) % 360`.
  - Aucun des deux → `SensorUnavailableError`.
- `MediaDeviceCamera` : `getUserMedia({ video: { facingMode: "environment" }, audio: false })`.
- Modèles IA : chargés une seule fois dans `load()`, backend WebGL de TensorFlow.js,
  COCO-SSD en `lite_mobilenet_v2`, ml5 `handPose({ maxHands: 1 })`.
- `main.ts` est le seul fichier qui instancie ces classes ; il choisit
  `SimulatedOrientationSensor` si l'URL contient `?simulate` ou si aucun capteur n'existe.
- Pas de tests unitaires ici : la vérification se fait sur téléphone (checklist de
  `docs/CONCEPTION.md` §7.5). Garde donc ces classes très minces.
