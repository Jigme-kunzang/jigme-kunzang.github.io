# Avancement

Mis à jour par Claude Code à la fin de chaque `/etape`. Statuts : à faire · en cours · à valider · validée.

| Étape | Contenu | Statut | Tests | Couverture | Notes |
|-------|---------|--------|-------|------------|-------|
| 0 | Squelette, outillage, CI | à valider | 1/1 (test bidon) | n/a (domaine et application vides) | Déploiement Pages à faire après le push |
| 1 | Domaine angles | à valider | 41/41 | domaine 100 % lignes, 91,7 % branches | Tests sans `describe` (règle des 20 lignes) |
| 2 | Ports, HeadingService, store, faux | à valider | 66/66 | domaine 100 %, application 100 % (lignes) | Ports créés au fil des étapes |
| 3 | Capteur simulé + HUD | à valider | 68/68 | inchangée | À vérifier à la main sur PC |
| 4 | Scène 3D du compas | à valider | 70/70 | inchangée | Capture headless OK |
| 5 | Caméra + vrai capteur + écran de démarrage (MVP) | à valider | 82/82 | 100 % lignes | À tester sur téléphone réel |
| 6 | Navigation, flèche, mini-carte, déclinaison | à valider | 115/115 | 100 % lignes | GPS émulé OK en headless |
| 7 | Détection d'objets IA | à valider | 134/134 | 100 % lignes | Modèle chargé en headless ; étiquettes à voir sur téléphone |
| 8 | Contrôle gestuel IA | à valider | 165/165 | 100 % lignes | handPose chargé en headless ; gestes à tester sur téléphone |
| 9 | Calibration, erreurs, README, démo | à valider | 174/174 | 100 % lignes | Vidéo de démo et lien Pages à ajouter par l'étudiant |
| 10 | Bonus : voix, PWA | à valider | 211/211 | 100 % lignes | Hors ligne vérifié en headless (réseau coupé) ; voix à tester sur téléphone |

## Journal

<!-- Claude ajoute ici, par étape : fichiers créés, décisions, écarts avec docs/CONCEPTION.md -->

### Étape 0 : squelette (à valider)

**Fichiers créés**

- `package.json`, `package-lock.json` : scripts du §8.1
- `tsconfig.json` : `strict`, `noUncheckedIndexedAccess`, `noImplicitReturns`, ES2022 + DOM, `bundler`
- `vite.config.ts` : `basicSsl()`, `base: "./"`
- `vitest.config.ts` : environnement `node`, couverture v8 sur `src/domain/**` (≥ 90 %) et
  `src/application/**` (≥ 80 %)
- `eslint.config.js` : `typescript-eslint` recommandé et règles du §3.2 sur `src/` et `tests/`
- `.prettierrc`, `.prettierignore`
- `index.html`, `src/main.ts` (affiche « Boussole 3D, prête »)
- `tests/unit/smoke.test.ts` : test bidon, **à supprimer à l'étape 1**
- `.github/workflows/ci.yml` : lint, typecheck, couverture et build à chaque push ;
  déploiement GitHub Pages sur `main` uniquement

**Résultats** : `lint`, `typecheck`, `test` (1/1), `coverage` et `build` verts.
Vérifications faites : ESLint rejette bien `any`, plus de 3 paramètres et les variables
inutilisées ; le seuil de couverture du domaine fait échouer `npm run coverage` sur un fichier
non testé (sonde temporaire, supprimée).

**Écarts et décisions**

- Branche `master` renommée en `main` (validé).
- `typescript` bloqué en `~6.0.3` : `typescript-eslint` 8.75 n'accepte pas TypeScript 7.
- Dépendances installées : uniquement l'outillage (vite 8, plugin-basic-ssl 2, vitest 5,
  coverage-v8 5, eslint 10, typescript-eslint 8, prettier 3, typescript 6). `jsdom`, `three`,
  `ml5`, `leaflet`, `geomagnetism` seront installés aux étapes qui en ont besoin (YAGNI).
- Pas de `@eslint/js` ni de `globals` (hors de la liste autorisée).
- `.prettierignore` ajouté pour que `npm run format` ne réécrive pas `INSTRUCTIONS.md`,
  `CLAUDE.md`, `docs/` ni `.claude/`.
- Déploiement non vérifié : il faut pousser sur `main` et activer
  Settings > Pages > Source : « GitHub Actions ».

### Étape 1 : domaine des angles (à valider)

**Fichiers créés** : `src/domain/angles/{angleMath,CardinalDirection,Heading,HeadingAccuracy}.ts`,
`src/domain/filters/CircularLowPassFilter.ts` et leurs tests dans `tests/unit/domain/`.
Test bidon de l'étape 0 supprimé.

**Résultats** : 41 tests verts ; couverture domaine 100 % lignes, 91,7 % branches.

**Écarts et décisions**

- La règle ESLint « 20 lignes par fonction » s'applique aussi aux fonctions passées à `describe` :
  les tests sont écrits avec des `it` au premier niveau (le fichier donne le contexte).
- `HeadingAccuracy` ajouté : union `{ status: "unknown" } | { status: "known"; degrees }`
  (iOS fournit la précision, Android non), plutôt qu'un nombre sentinelle.
- `CircularLowPassFilter` : `smoothing` dans [0, 1[ (poids de l'historique), méthode `reset()`
  ajoutée pour la recalibration. La première mesure est prise telle quelle (le vecteur part de 0).
- Points cardinaux en français sur 16 secteurs (O = ouest).

### Étape 2 : port du capteur, HeadingService, store (à valider)

**Fichiers créés** : `src/domain/orientation/{screenCorrection,Tilt}.ts`,
`src/shared/errors/{AppError,SensorPermissionDeniedError,SensorUnavailableError}.ts`,
`src/ports/OrientationSensor.ts`, `src/application/{AppState,AppStateStore,HeadingService}.ts`,
`tests/fakes/{FakeOrientationSensor,stateFactories}.ts` et les tests associés.

**Résultats** : 66 tests verts ; couverture 100 % lignes, 92,3 % branches.

**Écarts et décisions**

- Seul le port `OrientationSensor` est créé ici : chaque autre port arrive avec le service
  qui l'utilise (YAGNI), et `AppState` grandit de la même façon.
- `HeadingService` prend un objet `deps` (capteur, store, filtre) ; la déclinaison sera
  ajoutée à l'étape 6 avec la position GPS (le vrai nord exige une position).
- L'état du cap suit `CLAUDE.md` : `{ status: "ready"; heading: Heading; tilt: Tilt }`
  (l'exemple du §7.3 plaçait `degrees` directement dans l'état).
- `OrientationReading` contient `beta`, `gamma` et `screenAngle` ; l'inclinaison (`Tilt`) est
  calculée dans le domaine. Limite : en paysage, le tangage reste approximatif.

### Étape 3 : capteur simulé et HUD (à valider)

**Fichiers créés** : `src/config/appConfig.ts`,
`src/infrastructure/sensors/SimulatedOrientationSensor.ts`, `src/presentation/dom.ts`,
`src/presentation/overlay/{HudView,SimulationPanelView}.ts`, `src/presentation/styles/app.css`.
`src/main.ts` assemble le store, le service de cap, le HUD et le panneau de simulation.
`Heading.roundedDegrees()` ajouté (testé) pour n'afficher jamais « 360° ».

**Résultats** : 68 tests verts, lint et build verts.

**Décisions** : le capteur simulé émet toutes les 50 ms comme un vrai capteur, pour que le
filtre converge ; le panneau ne connaît pas l'infrastructure (rappel passé par `main.ts`).
Pour l'instant la simulation est toujours active : le choix `?simulate` arrive à l'étape 5.

### Étape 4 : scène 3D du compas (à valider)

**Fichiers créés** : `src/presentation/three/{CompassScene,CompassRoseFactory,SceneLayer,placement,textSprite,disposeObject}.ts`.
Dépendances : `three` et `@types/three` (types nécessaires en TypeScript strict).

**Résultats** : 70 tests verts, lint et build verts. Capture d'écran headless (Chrome +
SwiftShader) : anneau gradué, N rouge devant, HUD « 0° N ».

**Écarts et décisions**

- `Tilt` refait (tests d'abord) : tangage et roulis de la caméra arrière calculés depuis la
  matrice de rotation W3C. L'ancienne formule `beta - 90` était fausse dès que le téléphone
  penche sur le côté (rotation « volant » : beta = 60°, gamma = −90°). Le roulis tient compte
  de `screen.orientation.angle`.
- Le compas est un anneau horizontal autour de l'utilisateur (rayon 3, 1,4 sous les yeux) :
  le groupe « monde » tourne selon le cap, la caméra selon le tangage et le roulis. La flèche
  et les étiquettes IA seront placées dans ce groupe à leur relèvement absolu.
- Champ de vision vertical de la caméra 3D : 63° (`appConfig`), approximation à ajuster
  sur le téléphone si les étiquettes sont décalées.

### Étape 5 : caméra, vrai capteur, écran de démarrage (à valider)

**Fichiers créés** : `src/application/{CompassApp,Startable}.ts`,
`src/shared/errors/{CameraUnavailableError,describeError}.ts`, `src/ports/CameraSource.ts`,
`src/infrastructure/camera/MediaDeviceCamera.ts`,
`src/infrastructure/sensors/DeviceOrientationSensor.ts`,
`src/presentation/overlay/{StartScreenView,ErrorBanner,cameraFeed}.ts`, `tests/fakes/FakeStartable.ts`.

**Résultats** : 82 tests verts, couverture 100 % lignes. Parcours vérifiés dans Chrome headless
(fausse caméra de Chrome) : démarrage, flux caméra en fond, cap qui suit le curseur (90° → E
devant), et sur appareil tactile sans boussole : bandeau « Aucune boussole détectée » + « Réessayer ».

**Écarts et décisions**

- `CompassApp` reçoit `{ store, essential, optional }` : le cap est indispensable (échec →
  phase `failed`), les autres modules sont optionnels (échec → message, l'app continue).
  La phase passe à `running` dès que le cap marche, sans attendre la caméra ni les modèles IA.
- `HeadingService` s'abonne au capteur dans son constructeur : « Réessayer » ne double plus
  les lectures (test de non-régression).
- Simulation automatique si `?simulate`, si l'API d'orientation n'existe pas, ou sur un
  appareil sans écran tactile (`pointer: coarse` faux) : la démo sur PC marche sans paramètre.
- Le vrai capteur attend une première lecture pendant 3 s, sinon `SensorUnavailableError`
  (cas de Chrome sur PC ou de Firefox Android sans cap absolu).
- La demande d'autorisation iOS est le premier appel synchrone de la chaîne du clic
  (`StartScreenView` → `CompassApp.start` → `HeadingService.start` → `requestPermission`).

### Étape 6 : navigation, flèche, mini-carte, déclinaison (à valider)

**Fichiers créés** : `src/domain/geo/{GeoPosition,Distance,geodesy,TargetRelation,NavigationTarget,visionCone}.ts`,
`src/shared/errors/{InvalidGeoPositionError,PositionUnavailableError}.ts`,
`src/ports/{PositionProvider,DeclinationProvider}.ts`, `src/application/NavigationService.ts`,
`src/infrastructure/geo/{BrowserPositionProvider,WmmDeclinationProvider}.ts`,
`src/presentation/three/TargetArrowMesh.ts`, `src/presentation/map/MiniMapView.ts`,
`src/presentation/overlay/navigationText.ts`, faux `FakePositionProvider`, `FixedDeclinationProvider`,
fixtures `tests/fixtures/places.ts`. Dépendances : `leaflet`, `@types/leaflet`, `geomagnetism`.

**Résultats** : 115 tests verts, couverture 100 % lignes. Headless avec GPS émulé à Paris :
« 2° N · vrai nord » (déclinaison WMM appliquée), cible choisie sur la carte agrandie →
« Point choisi · 296 m · 47° NE · tournez à droite de 45° », flèche jaune vers le NE, cône sur la carte.

**Écarts et décisions**

- La déclinaison est appliquée par `HeadingService` dès que la position est connue
  (sinon le cap reste « nord magnétique ») ; l'adaptateur WMM met en cache par position.
- Ordre du traitement : correction d'écran → filtre → déclinaison (la déclinaison est quasi
  constante, filtrer avant est équivalent et plus simple).
- La flèche 3D est posée devant l'utilisateur et pointe vers la cible (style GPS de voiture),
  plutôt qu'ancrée au relèvement de la cible : ancrée, elle sortait du champ.
- Choix de la cible : uniquement sur la carte agrandie (bouton « Agrandir »), pour éviter
  les touches accidentelles sur la mini-carte. La liste de lieux arrivera avec la voix (étape 10).

### Étape 7 : détection d'objets IA (à valider)

**Fichiers créés** : `src/domain/detection/{DetectedObject,directionFromBoundingBox,fieldOfView}.ts`,
`src/shared/errors/ModelLoadError.ts`, `src/ports/{ObjectDetector,Scheduler}.ts`,
`src/application/{DetectionService,reportError}.ts`,
`src/infrastructure/ai/CocoSsdObjectDetector.ts`, `src/infrastructure/time/IntervalScheduler.ts`,
`src/presentation/three/{DetectionLabelLayer,cocoLabels}.ts`, faux `FakeObjectDetector`, `FakeScheduler`.
Dépendances : `@tensorflow/tfjs`, `@tensorflow-models/coco-ssd`, `ml5` (pour l'étape 8).

**Résultats** : 134 tests verts, couverture 100 % lignes. En headless : COCO-SSD
`lite_mobilenet_v2` téléchargé et exécuté sans erreur (la fausse caméra de Chrome ne contient
aucun objet : affichage des étiquettes à vérifier sur téléphone).

**Écarts et décisions**

- **ml5 1.5.1 ne contient pas `objectDetector`** : détection avec TF.js + COCO-SSD comme prévu.
  TensorFlow sera donc chargé deux fois (risque du §9) ; pour limiter l'impact, TF.js et
  COCO-SSD sont importés dynamiquement (chunks séparés, chargés après « Démarrer »).
- **`.npmrc` avec `ignore-scripts=true`** : toutes les versions 1.x de ml5 lancent
  `patch-package` en `postinstall` sans le déclarer en dépendance, ce qui fait échouer
  `npm i` / `npm ci`. Aucun de nos paquets n'a besoin de scripts d'installation.
- `npm audit` signale 20 vulnérabilités dans les dépendances déclarées de ml5 (vega,
  node-fetch…) ; elles ne sont pas dans notre bundle (ml5 est livré précompilé).
- Le port `ObjectDetector.detect()` ne prend pas d'argument : l'adaptateur reçoit l'élément
  `<video>` à la construction (dans `main.ts`), l'application reste sans DOM.
- Champ de vision : `cameraLongSideFovDegrees` (grand côté de l'image) ; le champ horizontal
  de l'image analysée est déduit de son format (`horizontalFovOf`).
- Le cap utilisé est celui du moment où l'image est prise (pas celui de la fin d'inférence).
- Une inférence en échec arrête la boucle et affiche un message (pas d'erreur silencieuse).
- Faux temps : `FakeScheduler.advanceBy(ms)` (horloge manuelle) plutôt que `vi.useFakeTimers()`,
  car le minuteur est injecté par un port.

### Étape 8 : contrôle gestuel IA (à valider)

**Fichiers créés** : `src/domain/gestures/{Gesture,GestureClassifier,GestureStabilizer}.ts`,
`src/ports/HandLandmarkSource.ts`, `src/application/GestureCommandService.ts`,
`src/application/commands/{Command,TogglePauseCommand,LockTargetAheadCommand,RecalibrateCommand}.ts`,
`src/infrastructure/ai/{Ml5HandLandmarkSource.ts,ml5.d.ts}`,
`src/presentation/overlay/gestureStatusText.ts`, fixtures `tests/fixtures/hands/*.json`,
faux `FakeHandLandmarkSource`.
**Modifiés** : `AppState` (`paused`, `gesture`, `calibration`, navigation `bearing-locked`),
`HeadingService` (pause, `recalibrate()`), `DetectionService` (pause), `NavigationService`
(`lockBearingAhead()`), HUD, flèche 3D, mini-carte, `main.ts`, `tsconfig.json`
(`resolveJsonModule` pour les fixtures).

**Résultats** : 165 tests verts, couverture 100 % lignes (domaine gestes 94,7 % branches).
En headless : handPose (lite) et COCO-SSD chargés ensemble sans erreur ni exception ;
COCO-SSD a reconnu un « cerf-volant » dans la fausse vidéo de Chrome (chaîne détection →
étiquette 3D validée de bout en bout).

**Écarts et décisions**

- Gestes (F11) : ✋ main ouverte = pause/reprise, ✊ poing = verrouiller la direction droit
  devant, ☝️ index levé = recalibrer. Table `Map<Gesture, Command>` construite dans `main.ts`.
- Classification sur les 4 doigts longs (pouce ignoré, trop ambigu) ; un doigt est tendu si
  `dist(poignet, bout) > 1,15 × dist(poignet, articulation du milieu)`. Fixtures JSON générées
  (main synthétique), à compléter par des captures réelles si besoin.
- **Hystérésis** dans `GestureStabilizer` : le geste stable ne change que lorsqu'un autre geste
  est vu N fois de suite ; une image isolée mal reconnue ne relance donc pas la pause.
  `reset()` ajouté pour l'arrêt.
- Une commande n'est exécutée qu'au **changement** de geste stable (garder le poing ne la
  répète pas).
- Cadence 10 Hz, N = 3 images → réaction en ~300 ms (objectif O4 : < 500 ms).
- « Verrouiller droit devant » crée l'état de navigation `bearing-locked` (cap fixe, sans GPS),
  affiché par la flèche 3D et le HUD (« Direction verrouillée · 127° SE · … ») ; « Effacer la
  cible » le supprime.
- Pause : le cap est figé et la détection d'objets suspendue ; la reconnaissance des gestes
  continue (pour pouvoir reprendre).
- ml5 n'a pas de types : déclaration minimale `ml5.d.ts`. ml5 (4 Mo) est chargé à la demande
  après « Démarrer ». TensorFlow.js est bien chargé deux fois (avertissements « kernel already
  registered » dans la console, sans effet) : risque §9 confirmé.
- `calibration: "requested"` est posé par la commande ; l'écran de calibration arrive à l'étape 9.

### Étape 9 : calibration, erreurs, README (à valider)

**Fichiers créés** : `src/domain/calibration/calibrationStatus.ts`,
`src/presentation/overlay/CalibrationView.ts`,
`src/shared/errors/{RenderingUnavailableError,InsecureContextError}.ts`, `README.md`,
`docs/captures/{demarrage,navigation,calibration}.png`.
**Modifiés** : `HeadingService` (`calibration` publiée à chaque lecture, `completeCalibration()`),
`AppState`, `SensorUnavailableError` (`relativeOrientationOnly()`), `DeviceOrientationSensor`,
`CompassScene` (WebGL absent → erreur typée), `main.ts`, `appConfig.ts`, styles.

**Résultats** : 174 tests verts, couverture 100 % lignes. En headless (curseur « Précision ») :
l'assistant s'ouvre à ±45°, « Terminé » le ferme, il ne revient pas tant que la précision
reste faible et se réarme quand elle redevient bonne.

**Écarts et décisions**

- Calibration (F12) : règle pure `nextCalibrationStatus(actuel, précision, seuil)` avec 4 états
  `ok | needed | requested | dismissed`. Seuil ±25° (`appConfig`). « Terminé » passe à
  `dismissed` pour ne pas harceler l'utilisateur ; une demande par geste (`requested`) reste
  affichée jusqu'à « Terminé ».
- Android ne donne pas de précision : l'assistant n'y apparaît qu'à la demande (geste ☝️).
- Erreurs complétées : contexte non HTTPS (message dès l'ouverture), WebGL indisponible (le
  HUD reste utilisable), Firefox Android sans orientation absolue (message « utilisez Chrome »),
  rejets de promesse et erreurs non interceptés affichés dans le bandeau au lieu d'être perdus.
- Captures prises en headless (mode simulation, caméra factice de Chrome). Une capture de la
  détection d'objets sur téléphone reste à ajouter (la caméra factice ne donne une détection
  qu'occasionnellement).
- **À faire par l'étudiant** : vidéo de démo, lien GitHub Pages dans le README (après le push
  et l'activation de Pages : *Settings > Pages > Source : GitHub Actions*).

### Étape 10 : bonus voix et PWA (à valider)

**Fichiers créés** : `src/domain/voice/parseVoiceCommand.ts`, `src/domain/angles/spokenCardinal.ts`,
`src/ports/{SpeechRecognizer,SpeechOutput}.ts`, `src/application/{VoiceCommandService,voiceReplies}.ts`,
`src/application/commands/{ClearTargetCommand,appCommands}.ts`,
`src/infrastructure/voice/{WebSpeechRecognizer,SpeechSynthesisOutput}.ts`,
`src/infrastructure/pwa/registerServiceWorker.ts`,
`src/shared/errors/{VoiceUnavailableError,OfflineModeUnavailableError}.ts`,
`src/presentation/{mountOverlays.ts,overlay/VoiceButtonView.ts}`,
`public/{manifest.webmanifest,sw.js,icons/*}`, fixtures `tests/fixtures/namedPlaces.ts`,
faux `FakeSpeechRecognizer`, `FakeSpeechOutput`.

**Résultats** : 211 tests verts, couverture 100 % lignes. En headless sur le build :
service worker actif ; application **et** modèles d'IA (COCO-SSD, handPose) en cache ; après
avoir vidé le cache HTTP et coupé le réseau, la page se recharge et l'application démarre
sans aucun message d'erreur. Bouton 🎤 : écoute, transcription, réponse affichée, retour au
repos.

**Écarts et décisions**

- **Aucune nouvelle dépendance** : service worker écrit à la main, icônes PNG générées une fois
  depuis `icons/icon.svg` (Chrome headless + Pillow, hors du projet).
- `public/sw.js` est en JavaScript : un service worker a besoin des types `WebWorker`,
  incompatibles avec les types `DOM` du `tsconfig` unique. Il reste petit et passe ESLint.
- Stratégie de cache : navigation en réseau d'abord (repli sur `index.html`), fichiers de
  l'application et modèles d'IA en cache d'abord ; tuiles de carte non mises en cache
  (« hors carte » de F15). À l'installation, le service worker lit `index.html` et met en cache
  les fichiers `assets/` référencés (sinon le bundle principal, chargé avant l'activation,
  manquait hors ligne).
- **Bogue trouvé et corrigé** : attendre `cache.put()` avant de rendre la réponse retardait
  les téléchargements de modèles (2 fichiers sur 10 en 40 s) ; la mise en cache se fait
  maintenant en arrière-plan (`event.waitUntil`).
- Service worker enregistré seulement en production (`import.meta.env.PROD`).
- Voix : un seul `listenOnce()` par appui (pas d'écoute continue, peu fiable sur mobile),
  coupé au bout de 8 s si le navigateur ne termine pas (constaté en headless). Les adaptateurs
  vocaux n'ont donc pas de couple `start()`/`stop()` : aucune ressource durable à libérer.
- Analyse des phrases dans le domaine (sans accents ni ponctuation, « œ » → « oe ») ; lieux
  nommés dans `appConfig.namedPlaces` (Paris, à adapter).
- Les commandes sont partagées entre gestes et voix (`createAppCommands`), chacune avec sa
  table `Map` ; `mountOverlays` regroupe les vues pour garder `main.ts` sous 200 lignes.
- Confidentialité : sur Chrome, l'audio part vers les serveurs de Google pendant l'écoute
  (indiqué dans le README).
