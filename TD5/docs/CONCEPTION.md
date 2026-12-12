# 🧭 Boussole 3D intelligente : caméra + compas 3D en 100 % IA

> **Document de conception** : objectif, architecture, fonctionnalités, structure du code, bibliothèques et stratégie de tests unitaires.
> Le code est entièrement généré par IA. Mon rôle est de **guider, vérifier, déboguer et corriger**, en avançant pas à pas.
> Tout le code produit doit respecter le fichier d'instructions **`INSTRUCTIONS.md`** (règles Clean Code, voir §3).
> Le développement se fait avec **Claude Code** : `CLAUDE.md` à la racine résume les règles, ce document reste la référence détaillée (voir §11).

---

## Sommaire

1. [Objectif](#1-objectif)
2. [Fonctionnalités](#2-fonctionnalités)
3. [Fichier d'instructions et règles appliquées](#3-fichier-dinstructions-et-règles-appliquées)
4. [Architecture](#4-architecture)
5. [Structure du code (modules, classes)](#5-structure-du-code-modules-classes)
6. [Bibliothèques utilisées](#6-bibliothèques-utilisées)
7. [Vérification par tests unitaires](#7-vérification-par-tests-unitaires)
8. [Plan de réalisation pas à pas](#8-plan-de-réalisation-pas-à-pas)
9. [Risques et parades](#9-risques-et-parades)
10. [Definition of Done](#10-definition-of-done)
11. [Utilisation avec Claude Code](#11-utilisation-avec-claude-code)

---

## 1. Objectif

### 1.1 Vision

Une **application web mobile** (smartphone) qui affiche le **flux de la caméra arrière** et y superpose une **boussole 3D en réalité augmentée** :

- un compas 3D gradué qui s'oriente selon le **cap réel** du téléphone et s'incline selon son inclinaison ;
- une **flèche 3D vers une destination** choisie, avec sa distance (ex. « 627 m ») ;
- une **mini-carte** avec la position et le cône de direction ;
- une couche **« intelligente »** : l'IA **détecte les objets** visibles dans la caméra et indique leur direction cardinale (« personne → 45° NE »), et l'application se **pilote par gestes de la main** sans toucher l'écran.

### 1.2 Objectifs mesurables

| # | Objectif | Critère de réussite |
|---|----------|---------------------|
| O1 | Application fonctionnelle | Tourne sur Android (Chrome) et iOS (Safari), publiée sur **GitHub Pages** (HTTPS) |
| O2 | Cap fiable | Écart ≤ 5° avec une boussole de référence, pas de saut entre 359° et 0° |
| O3 | Rendu fluide | Rendu 3D ≥ 30 fps sur un smartphone milieu de gamme |
| O4 | IA utile | Détection d'objets ≥ 5 inférences/s, gestes reconnus en < 500 ms |
| O5 | Code propre | 0 erreur ESLint, règles de `INSTRUCTIONS.md` respectées |
| O6 | Code vérifié | Tests unitaires verts, couverture ≥ 90 % sur `domain/`, ≥ 80 % sur `application/` |
| O7 | Projet fonctionnel sur GitHub | README, démo en ligne, CI verte (lint + tests + build) |

### 1.3 Contraintes

- **100 % IA** : je ne code pas « à la main », je pilote l'IA avec des demandes courtes et précises et je relis tout.
- **HTTPS obligatoire** : la caméra, la géolocalisation et les capteurs d'orientation ne marchent qu'en contexte sécurisé.
- **iOS** : l'accès aux capteurs exige un clic de l'utilisateur (`DeviceOrientationEvent.requestPermission()`).
- **Vie privée** : tout le traitement IA se fait **dans le navigateur**. Aucune image ne quitte le téléphone.

---

## 2. Fonctionnalités

Priorités : **P1** = indispensable (MVP), **P2** = « intelligent » (cœur du sujet IA), **P3** = bonus.

| ID | Fonctionnalité | Priorité | Description |
|----|----------------|----------|-------------|
| F1 | Écran de démarrage | P1 | Bouton « Démarrer » qui demande les autorisations (caméra, capteurs, GPS) au clic, ce qui est requis sur iOS |
| F2 | Flux caméra plein écran | P1 | Caméra arrière (`facingMode: "environment"`) en fond |
| F3 | Cap magnétique | P1 | Lecture de l'orientation (iOS : `webkitCompassHeading`, Android : `deviceorientationabsolute`) et correction selon l'orientation de l'écran |
| F4 | Lissage du cap | P1 | Filtre passe-bas **circulaire** (sur sinus et cosinus) pour supprimer le tremblement et le saut 359° → 0° |
| F5 | Compas 3D en AR | P1 | Disque gradué Three.js avec N/E/S/O, qui tourne selon le cap et s'incline selon le tangage et le roulis |
| F6 | HUD | P1 | Cap en degrés, point cardinal (N, NE…), précision, état des capteurs |
| F7 | Géolocalisation + vrai nord | P2 | Position GPS et **déclinaison magnétique** (modèle WMM) pour passer du nord magnétique au nord géographique |
| F8 | Navigation vers une cible | P2 | Choix d'une destination (clic sur la carte ou liste de lieux), **relèvement** et **distance** (Haversine), flèche 3D vers la cible |
| F9 | Mini-carte | P2 | Carte Leaflet/OpenStreetMap avec position, cible et cône de vision |
| F10 | **Détection d'objets IA** | P2 | COCO-SSD sur le flux caméra, étiquettes 3D ancrées avec leur direction cardinale |
| F11 | **Contrôle gestuel IA** | P2 | ml5 `handPose` : ✋ main ouverte = pause/reprise, ✊ poing = verrouiller la cible droit devant, ☝️ index levé = recalibrer |
| F12 | Assistant de calibration | P2 | Détection d'une précision faible et animation « faites un 8 avec le téléphone » |
| F13 | Mode simulation (desktop) | P2 | Capteurs simulés par curseurs, pour développer et faire la démo sur PC |
| F14 | Commande vocale | P3 | Web Speech API : « cap ? », « cible tour Eiffel »… |
| F15 | PWA | P3 | Installation sur l'écran d'accueil, fonctionnement hors ligne (hors carte) |

---

## 3. Fichier d'instructions et règles appliquées

Le fichier fourni (**règles Clean Code pour la génération de code par IA**) est placé à la racine du dépôt sous le nom **`INSTRUCTIONS.md`**. `CLAUDE.md` l'importe, donc Claude Code le charge à chaque session. Une grande partie des règles est **vérifiée automatiquement** par ESLint, relancé par un hook après chaque fichier modifié, pour ne pas dépendre de ma seule relecture.

### 3.1 Traduction des règles en décisions concrètes

| Règle de `INSTRUCTIONS.md` | Application dans le projet | Vérification |
|----------------------------|----------------------------|--------------|
| Noms révélant l'intention, pas de `data`, `info`, `manager` | `HeadingService`, `CircularLowPassFilter`, `TargetArrowMesh` ; pas de `SensorManager` | Relecture |
| Classes = noms, méthodes = verbes | `NavigationService.computeRelation()`, `CompassScene.render()` | Relecture |
| Fonctions < 20 lignes | Une fonction = une étape | ESLint `max-lines-per-function: 20` |
| 0 à 2 arguments, 3 maximum, pas de booléen « drapeau » | Objets valeur (`GeoPosition`, `Heading`) plutôt que listes de nombres | ESLint `max-params: 3` |
| Séparer commandes et requêtes | `HeadingService.update(reading)` modifie l'état, `HeadingService.current()` le lit | Relecture + tests |
| Exceptions plutôt que codes d'erreur, avec contexte | `SensorPermissionDeniedError("orientation refusée sur iOS")` | Tests unitaires |
| Ne pas retourner `null` | Listes vides pour les détections, union discriminée `{ status: "waiting" } \| { status: "ready", heading }` | `strictNullChecks` TypeScript |
| Pas de code commenté, peu de commentaires | Seulement JSDoc sur les API publiques et avertissements | ESLint `no-warning-comments` (hors TODO) |
| Fichiers petits, lignes 80–120 caractères | ≤ 200 lignes par fichier, `printWidth: 100` | ESLint `max-lines`, Prettier |
| Loi de Déméter | Les vues reçoivent un `AppState` déjà calculé, sans chaîner des appels | Relecture |
| Éviter `switch` (préférer le polymorphisme) | Geste → **Commande** via une table `Map<Gesture, Command>` | Relecture |
| Obsession des primitives à éviter | `Angle`, `Heading`, `GeoPosition`, `Distance` sont des objets valeur | Relecture |
| Concurrence séparée et sections courtes | Boucle IA (5–10 Hz) séparée de la boucle de rendu (60 Hz), garde anti-inférences simultanées | Tests avec faux temps |
| Construction séparée de l'usage (injection de dépendances) | Tout est assemblé dans `main.ts` (composition root) | Relecture |
| Programmer vers des interfaces | Dossier `ports/` : `OrientationSensor`, `ObjectDetector`… | TypeScript |
| Composition plutôt qu'héritage | La scène 3D **contient** ses objets, aucune hiérarchie de classes | Relecture |
| DRY, YAGNI, KISS | Pas de framework UI (DOM natif) ni de fonctionnalité P3 avant la fin du P2 | Relecture |
| Tests F.I.R.S.T., AAA, un concept par test | Voir §7 | Vitest |

### 3.2 Configuration ESLint qui fait respecter les instructions

```js
// eslint.config.js (extrait)
rules: {
  "max-lines-per-function": ["error", { max: 20, skipBlankLines: true, skipComments: true }],
  "max-params": ["error", 3],
  "max-lines": ["error", { max: 200, skipBlankLines: true }],
  "max-depth": ["error", 3],
  "complexity": ["error", 8],
  "no-warning-comments": ["warn", { terms: ["fixme", "xxx"] }],
  "@typescript-eslint/no-explicit-any": "error",
  "@typescript-eslint/no-unused-vars": "error",
}
```

---

## 4. Architecture

### 4.1 Choix : architecture en couches de type « ports et adaptateurs » (hexagonale légère)

**Pourquoi ?**

- Le **cœur métier** (calculs d'angles, de distances, filtrage, classification de gestes) est du **pur calcul sans navigateur**, donc **testable unitairement** en quelques millisecondes.
- Les **capteurs, la caméra et l'IA** sont derrière des **interfaces (ports)**. On peut les remplacer par des **faux** dans les tests ou par la **simulation** sur PC.
- On peut **changer de modèle IA** (COCO-SSD → ml5 `objectDetector`) en remplaçant **un seul adaptateur**.

### 4.2 Les 4 couches

| Couche | Dossier | Rôle | Dépend de |
|--------|---------|------|-----------|
| **Domaine** | `src/domain/` | Objets valeur et calculs purs : angles, géodésie, filtres, gestes | Rien (TypeScript pur) |
| **Application** | `src/application/` | Cas d'usage : calcul du cap, navigation, détection, commandes gestuelles, état global | Domaine + ports |
| **Ports** | `src/ports/` | Interfaces : ce dont l'application a besoin (capteur, caméra, détecteur…) | Domaine |
| **Infrastructure** | `src/infrastructure/` | Adaptateurs concrets : API du navigateur, TensorFlow.js, ml5 | Ports + bibliothèques |
| **Présentation** | `src/presentation/` | Rendu Three.js, HUD, carte Leaflet, écrans | État de l'application |

**Règle de dépendance :** les flèches pointent toujours **vers le domaine**. Le domaine n'importe jamais Three.js, ml5 ou le DOM.

### 4.3 Schéma

```mermaid
flowchart TB
    subgraph Infrastructure
        DOS[DeviceOrientationSensor]
        SIM[SimulatedOrientationSensor]
        GPS[BrowserPositionProvider]
        CAM[MediaDeviceCamera]
        COCO[CocoSsdObjectDetector]
        HAND[Ml5HandGestureSource]
    end

    subgraph Ports
        P1([OrientationSensor])
        P2([PositionProvider])
        P3([CameraSource])
        P4([ObjectDetector])
        P5([HandLandmarkSource])
    end

    subgraph Application
        HS[HeadingService]
        NS[NavigationService]
        DS[DetectionService]
        GS[GestureCommandService]
        ST[(AppStateStore)]
    end

    subgraph Domaine
        D1[angleMath / Heading]
        D2[geodesy / GeoPosition]
        D3[CircularLowPassFilter]
        D4[GestureClassifier]
        D5[DirectionFromBoundingBox]
    end

    subgraph Présentation
        SC[CompassScene Three.js]
        HUD[HudView]
        MAP[MiniMapView Leaflet]
    end

    DOS & SIM --> P1
    GPS --> P2
    CAM --> P3
    COCO --> P4
    HAND --> P5

    P1 --> HS
    P2 --> NS
    P3 --> DS
    P4 --> DS
    P5 --> GS

    HS --> D1 & D3
    NS --> D2
    DS --> D5
    GS --> D4

    HS & NS & DS & GS --> ST
    ST --> SC & HUD & MAP
```

### 4.4 Flux de données (comment ça tourne)

1. **Capteur → service** : `DeviceOrientationSensor` émet une `OrientationReading` brute (~60 Hz). `HeadingService.update()` applique, dans l'ordre : correction d'écran, déclinaison magnétique, filtre circulaire. Il publie ensuite un `Heading` dans le store.
2. **GPS → navigation** : à chaque nouvelle position, `NavigationService` recalcule le relèvement et la distance vers la cible.
3. **Boucle IA (5–10 Hz, séparée)** : `DetectionService` prend une image de la caméra. **Si une inférence est déjà en cours, il saute le tour** (garde de concurrence). Il convertit chaque boîte en direction absolue : `cap + ((x_centre / largeur) − 0,5) × champ_horizontal`.
4. **Boucle gestes (~10 Hz)** : les points de la main sont classés en geste. Le `GestureStabilizer` exige N images identiques avant de déclencher la **commande** associée.
5. **Boucle de rendu (`requestAnimationFrame`, 60 Hz)** : les vues **lisent** le store et dessinent. Elles ne calculent rien et ne modifient pas l'état.

### 4.5 Implémentation des mécanismes clés

- **Injection de dépendances** : `main.ts` est la **seule** classe qui fait des `new` d'adaptateurs. Elle choisit `DeviceOrientationSensor` ou `SimulatedOrientationSensor` selon `?simulate` dans l'URL ou l'absence de capteur.
- **Store observable** : `AppStateStore` minimaliste (`getState()`, `update(partial)`, `subscribe(listener)`), état immuable, sans bibliothèque.
- **Gestion d'erreurs** : erreurs typées dans `src/shared/errors/`. `CompassApp.start()` utilise `try/catch/finally` et l'`ErrorBanner` affiche un message clair avec une solution (« Autorisez la caméra dans Réglages > Safari »).
- **Commandes** : `Command { execute(): void }` (`TogglePauseCommand`, `LockTargetAheadCommand`, `RecalibrateCommand`) associées aux gestes dans une table, sans `switch`.
- **Cycle de vie** : `start()` / `stop()` sur chaque adaptateur (libération de la caméra, retrait des écouteurs, `dispose()` des modèles et des objets Three.js).

---

## 5. Structure du code (modules, classes)

### 5.1 Arborescence

```
boussole-3d-ia/
├── CLAUDE.md                        ← mémoire du projet pour Claude Code
├── INSTRUCTIONS.md                  ← règles Clean Code (fichier fourni)
├── .claude/                         ← règles par dossier, commandes, hooks (voir §11)
├── docs/
│   ├── CONCEPTION.md                ← ce document
│   └── AVANCEMENT.md                ← suivi des étapes
├── README.md
├── index.html
├── package.json
├── tsconfig.json                    ← "strict": true
├── vite.config.ts
├── vitest.config.ts
├── eslint.config.js
├── .github/workflows/ci.yml         ← lint + tests + build + déploiement Pages
├── public/
│   └── models/                      ← (optionnel) modèles 3D .glb
├── src/
│   ├── main.ts                      ← composition root
│   ├── config/
│   │   └── appConfig.ts             ← FOV caméra, fréquences IA, seuils
│   ├── shared/
│   │   └── errors/
│   │       ├── SensorPermissionDeniedError.ts
│   │       ├── SensorUnavailableError.ts
│   │       ├── CameraUnavailableError.ts
│   │       └── ModelLoadError.ts
│   ├── domain/
│   │   ├── angles/
│   │   │   ├── angleMath.ts
│   │   │   ├── Heading.ts
│   │   │   └── CardinalDirection.ts
│   │   ├── geo/
│   │   │   ├── GeoPosition.ts
│   │   │   ├── geodesy.ts
│   │   │   └── TargetRelation.ts
│   │   ├── filters/
│   │   │   └── CircularLowPassFilter.ts
│   │   ├── orientation/
│   │   │   └── screenCorrection.ts
│   │   ├── detection/
│   │   │   ├── DetectedObject.ts
│   │   │   └── directionFromBoundingBox.ts
│   │   └── gestures/
│   │       ├── Gesture.ts
│   │       ├── GestureClassifier.ts
│   │       └── GestureStabilizer.ts
│   ├── ports/
│   │   ├── OrientationSensor.ts
│   │   ├── PositionProvider.ts
│   │   ├── CameraSource.ts
│   │   ├── ObjectDetector.ts
│   │   ├── HandLandmarkSource.ts
│   │   └── DeclinationProvider.ts
│   ├── application/
│   │   ├── CompassApp.ts
│   │   ├── AppState.ts
│   │   ├── AppStateStore.ts
│   │   ├── HeadingService.ts
│   │   ├── NavigationService.ts
│   │   ├── DetectionService.ts
│   │   ├── GestureCommandService.ts
│   │   └── commands/
│   │       ├── Command.ts
│   │       ├── TogglePauseCommand.ts
│   │       ├── LockTargetAheadCommand.ts
│   │       └── RecalibrateCommand.ts
│   ├── infrastructure/
│   │   ├── sensors/
│   │   │   ├── DeviceOrientationSensor.ts
│   │   │   └── SimulatedOrientationSensor.ts
│   │   ├── geo/
│   │   │   ├── BrowserPositionProvider.ts
│   │   │   └── WmmDeclinationProvider.ts
│   │   ├── camera/
│   │   │   └── MediaDeviceCamera.ts
│   │   └── ai/
│   │       ├── CocoSsdObjectDetector.ts
│   │       └── Ml5HandLandmarkSource.ts
│   └── presentation/
│       ├── three/
│       │   ├── CompassScene.ts
│       │   ├── CompassRoseFactory.ts
│       │   ├── TargetArrowMesh.ts
│       │   └── DetectionLabelLayer.ts
│       ├── overlay/
│       │   ├── StartScreenView.ts
│       │   ├── HudView.ts
│       │   ├── CalibrationView.ts
│       │   ├── SimulationPanelView.ts
│       │   └── ErrorBanner.ts
│       ├── map/
│       │   └── MiniMapView.ts
│       └── styles/
│           └── app.css
└── tests/
    ├── fakes/
    │   ├── FakeOrientationSensor.ts
    │   ├── FakePositionProvider.ts
    │   ├── FakeObjectDetector.ts
    │   ├── FakeHandLandmarkSource.ts
    │   └── FixedDeclinationProvider.ts
    └── unit/
        ├── domain/…                 ← miroir de src/domain
        └── application/…            ← miroir de src/application
```

### 5.2 Responsabilités par classe et module

#### Domaine (`src/domain/`) : pur, sans dépendance

| Fichier | Type | Responsabilité | API principale |
|---------|------|----------------|----------------|
| `angleMath.ts` | Fonctions pures | Arithmétique circulaire | `normalizeDegrees(d)`, `shortestAngularDifference(from, to)`, `toRadians(d)` |
| `Heading.ts` | Objet valeur | Cap en degrés, précision, référence (magnétique ou vrai) | `Heading.magnetic(deg, accuracy)`, `toTrueNorth(declination)` |
| `CardinalDirection.ts` | Fonction pure | Degrés → « N », « NE »… (16 secteurs) | `cardinalFromDegrees(deg)` |
| `GeoPosition.ts` | Objet valeur | Latitude, longitude, précision, avec validation des bornes | `GeoPosition.of(lat, lon)` |
| `geodesy.ts` | Fonctions pures | Distance et relèvement entre deux points | `haversineDistance(a, b)`, `initialBearing(a, b)` |
| `TargetRelation.ts` | Objet valeur | Distance, relèvement absolu et relatif au cap | `relativeTo(heading)` |
| `CircularLowPassFilter.ts` | Classe | Lissage d'angles sur sinus et cosinus | `push(deg)` (commande), `value()` (requête) |
| `screenCorrection.ts` | Fonctions pures | Conversion `alpha` Android → cap, compensation de la rotation d'écran | `headingFromAlpha(alpha)`, `compensateScreenAngle(heading, angle)` |
| `directionFromBoundingBox.ts` | Fonction pure | Boîte de détection + cap + champ de vision → direction absolue | `directionOf(box, frame, heading)` |
| `GestureClassifier.ts` | Classe | 21 points de la main → `Gesture` (ouverte, poing, index, aucun) | `classify(landmarks)` |
| `GestureStabilizer.ts` | Classe | Anti-rebond : un geste n'est validé qu'après N images identiques | `push(gesture)`, `stableGesture()` |

#### Ports (`src/ports/`) : interfaces

```ts
export interface OrientationSensor {
  start(): Promise<void>;          // peut lever SensorPermissionDeniedError
  stop(): void;
  onReading(listener: (reading: OrientationReading) => void): void;
}

export interface ObjectDetector {
  load(): Promise<void>;           // peut lever ModelLoadError
  detect(frame: HTMLVideoElement): Promise<DetectedObject[]>; // jamais null : [] si rien
}
```

Les autres ports suivent le même modèle : `PositionProvider`, `CameraSource`, `HandLandmarkSource` et `DeclinationProvider`.

#### Application (`src/application/`) : cas d'usage

| Classe | Responsabilité |
|--------|----------------|
| `CompassApp` | Cycle de vie global : `start()` (autorisations, démarrage des adaptateurs, boucles) et `stop()` |
| `AppState` / `AppStateStore` | Type de l'état (union discriminée) et store observable immuable |
| `HeadingService` | Chaîne de traitement du cap : lecture brute, correction d'écran, déclinaison, filtre, puis publication |
| `NavigationService` | Cible courante, recalcul de `TargetRelation` à chaque position ou cap |
| `DetectionService` | Boucle IA cadencée, garde « une inférence à la fois », conversion en directions |
| `GestureCommandService` | Points de la main → geste stable → `Command.execute()` via une table |
| `commands/*` | Une classe par action, avec la seule méthode `execute()` |

#### Infrastructure (`src/infrastructure/`) : adaptateurs

| Classe | Implémente | Détail technique |
|--------|------------|------------------|
| `DeviceOrientationSensor` | `OrientationSensor` | iOS : `requestPermission()` + `webkitCompassHeading` ; Android : `deviceorientationabsolute` |
| `SimulatedOrientationSensor` | `OrientationSensor` | Valeurs pilotées par les curseurs (`SimulationPanelView`) |
| `BrowserPositionProvider` | `PositionProvider` | `navigator.geolocation.watchPosition` (haute précision) |
| `WmmDeclinationProvider` | `DeclinationProvider` | Bibliothèque `geomagnetism` (modèle magnétique mondial) |
| `MediaDeviceCamera` | `CameraSource` | `getUserMedia({ video: { facingMode: "environment" } })` |
| `CocoSsdObjectDetector` | `ObjectDetector` | TensorFlow.js (WebGL) + COCO-SSD `lite_mobilenet_v2` |
| `Ml5HandLandmarkSource` | `HandLandmarkSource` | `ml5.handPose({ maxHands: 1 })` |

#### Présentation (`src/presentation/`) : affichage seul

| Classe | Responsabilité |
|--------|----------------|
| `CompassScene` | Scène, caméra et `WebGLRenderer` transparent par-dessus la vidéo, boucle `render()` |
| `CompassRoseFactory` | Fabrique le disque gradué (géométries, textures des lettres N/E/S/O) |
| `TargetArrowMesh` | Flèche 3D orientée vers le relèvement relatif de la cible |
| `DetectionLabelLayer` | Étiquettes `CSS2DRenderer` des objets détectés (« 🚗 voiture, 120° SE ») |
| `HudView` | Texte du cap, point cardinal, distance, précision |
| `StartScreenView` / `CalibrationView` / `ErrorBanner` / `SimulationPanelView` | Écrans et bandeaux |
| `MiniMapView` | Carte Leaflet : marqueur de position, cible, cône de direction |

### 5.3 Composition root (assemblage)

```ts
// src/main.ts
const store = new AppStateStore();
const sensor = shouldSimulate() ? new SimulatedOrientationSensor() : new DeviceOrientationSensor();

const app = new CompassApp({
  heading: new HeadingService(sensor, new WmmDeclinationProvider(), store),
  navigation: new NavigationService(new BrowserPositionProvider(), store),
  detection: new DetectionService(new MediaDeviceCamera(), new CocoSsdObjectDetector(), store),
  gestures: new GestureCommandService(new Ml5HandLandmarkSource(), buildGestureCommands(store)),
});

new StartScreenView(() => app.start()).show();
```

> `CompassApp` reçoit **un seul objet** de dépendances, ce qui respecte la limite de 3 arguments.

---

## 6. Bibliothèques utilisées

### 6.1 Exécution (dans le navigateur)

| Bibliothèque | Rôle dans le projet | Pourquoi ce choix |
|--------------|---------------------|-------------------|
| **three** (Three.js, version stable récente) | Compas 3D, flèche, étiquettes (`CSS2DRenderer`) | Standard du web 3D, très bien documenté, l'IA le génère de façon fiable |
| **@tensorflow/tfjs** | Moteur d'inférence (backend WebGL) | Base de l'écosystème IA du cours |
| **@tensorflow-models/coco-ssd** | Détection de 80 classes d'objets | Modèle léger adapté au mobile (`lite_mobilenet_v2`) |
| **ml5** (v1.x) | `handPose` pour le contrôle gestuel | API simple, cohérente avec le cours (ml5.js) |
| **leaflet** | Mini-carte et tuiles OpenStreetMap | Léger, gratuit, sans clé d'API |
| **geomagnetism** | Déclinaison magnétique (WMM) | Permet de passer au vrai nord sans service distant |

**API natives du navigateur** (sans bibliothèque) : `DeviceOrientationEvent`, `Geolocation`, `MediaDevices.getUserMedia`, `screen.orientation`, `requestAnimationFrame` et, en bonus, `SpeechRecognition`.

> ⚠️ **Point de vigilance :** ml5 v1 embarque sa propre version de TensorFlow.js. L'équipe ml5 a annoncé en 2025 le **retour de `objectDetector`** dans la v1. Si la version installée le propose, j'utiliserai **ml5 pour les deux modèles** et je retirerai `tfjs` et `coco-ssd` pour éviter de charger TensorFlow deux fois. Grâce au port `ObjectDetector`, cela revient à **changer un seul adaptateur**.

### 6.2 Développement et qualité

| Outil | Rôle |
|-------|------|
| **vite** | Serveur de développement et build de production |
| **@vitejs/plugin-basic-ssl** | HTTPS local pour tester sur le téléphone via le Wi-Fi |
| **typescript** (`strict`) | Interfaces, objets valeur, pas de `null` implicite |
| **vitest** + **@vitest/coverage-v8** | Tests unitaires et couverture |
| **jsdom** | Environnement DOM minimal pour les rares tests qui en ont besoin |
| **eslint** + **typescript-eslint** | Vérification automatique des règles de `INSTRUCTIONS.md` |
| **prettier** | Formatage homogène (`printWidth: 100`) |
| **GitHub Actions** + **GitHub Pages** | CI (lint, tests, build) et déploiement HTTPS |

---

## 7. Vérification par tests unitaires

### 7.1 Stratégie

- **Ce qu'on teste unitairement** : tout le **domaine** et toute l'**application** (avec des faux adaptateurs). C'est là que se trouve la logique.
- **Ce qu'on ne teste pas unitairement** : l'infrastructure (API du navigateur, modèles IA) et le rendu Three.js. Ils sont vérifiés par une **checklist manuelle sur téléphone réel** (§7.5).
- **Principes (issus de `INSTRUCTIONS.md`)** :
  - **F.I.R.S.T.** : aucun test ne touche au réseau, à la caméra ou à un vrai modèle. Le temps est simulé avec `vi.useFakeTimers()`.
  - **AAA** (Arrange-Act-Assert) dans chaque test.
  - **Un concept par test**, avec un **nom qui décrit le comportement** (« renvoie +20° pour aller de 350° à 10° »).
  - Le code de test suit les mêmes règles que le code de production.

### 7.2 Cas de test prévus

| Module | Cas testés |
|--------|------------|
| `angleMath` | Normalisation (−10 → 350, 370 → 10, 720 → 0) ; différence la plus courte (350→10 = +20, 10→350 = −20, 0→180 = ±180) |
| `CardinalDirection` | 0 → N, 22 → NNE, 45 → NE, 359 → N, limites de secteurs |
| `CircularLowPassFilter` | Valeur stable inchangée ; **pas de saut entre 359 et 1** (le lissage reste vers 0, pas vers 180) ; convergence après N échantillons |
| `screenCorrection` | `alpha` Android → cap ; compensation à 0°, 90°, 270° |
| `Heading` | Passage au vrai nord avec déclinaison positive et négative, normalisée |
| `geodesy` | Paris → Lyon ≈ 392 km (tolérance 1 %) ; relèvement plein nord = 0°, plein est ≈ 90° ; même point = distance 0 |
| `GeoPosition` | Latitude hors [−90, 90] → exception avec message contextuel |
| `TargetRelation` | Cible à 90° et cap à 80° → relatif +10° (à droite) |
| `directionFromBoundingBox` | Objet centré → cap ; bord droit → cap + FOV/2 ; passage par 360° |
| `GestureClassifier` | Points « main ouverte », « poing », « index » (fixtures JSON) → bon geste ; liste vide → `NONE` |
| `GestureStabilizer` | Geste validé après N images identiques seulement ; réinitialisé par un geste différent |
| `HeadingService` | Lecture brute → cap publié dans le store, corrigé et lissé ; capteur refusé → `SensorPermissionDeniedError` remontée |
| `NavigationService` | Nouvelle position → relation recalculée ; sans cible → aucune relation |
| `DetectionService` | Cadence respectée (faux temps) ; **pas de seconde inférence pendant la première** ; aucune détection → `[]` |
| `GestureCommandService` | Poing stable → `LockTargetAheadCommand` exécutée une seule fois |
| `AppStateStore` | `update` notifie les abonnés ; l'état précédent n'est pas modifié (immutabilité) |

### 7.3 Exemples de tests

```ts
// tests/unit/domain/angles/angleMath.test.ts
import { describe, it, expect } from "vitest";
import { shortestAngularDifference } from "../../../../src/domain/angles/angleMath";

describe("shortestAngularDifference", () => {
  it("renvoie +20° pour aller de 350° à 10° en passant par le nord", () => {
    // Arrange
    const from = 350;
    const to = 10;
    // Act
    const difference = shortestAngularDifference(from, to);
    // Assert
    expect(difference).toBe(20);
  });
});
```

```ts
// tests/unit/domain/filters/CircularLowPassFilter.test.ts
it("lisse autour de 0° sans basculer vers 180° quand les mesures oscillent entre 359° et 1°", () => {
  // Arrange
  const filter = new CircularLowPassFilter({ smoothing: 0.5 });
  // Act
  [359, 1, 359, 1].forEach((degrees) => filter.push(degrees));
  // Assert
  expect(Math.abs(shortestAngularDifference(filter.value(), 0))).toBeLessThan(2);
});
```

```ts
// tests/unit/application/HeadingService.test.ts
it("publie un cap corrigé vers le vrai nord à partir d'une lecture brute", async () => {
  // Arrange
  const sensor = new FakeOrientationSensor();
  const store = new AppStateStore();
  const service = new HeadingService(sensor, new FixedDeclinationProvider(2), store);
  await service.start();
  // Act
  sensor.emit({ compassHeading: 90, accuracy: 5 });
  // Assert
  expect(store.getState().heading).toMatchObject({ status: "ready", degrees: 92 });
});
```

### 7.4 Commandes et intégration continue

```bash
npm run lint        # ESLint : règles de INSTRUCTIONS.md
npm run typecheck   # TypeScript sans émission
npm test            # Vitest
npm run coverage    # seuils : domain ≥ 90 %, application ≥ 80 % (la CI échoue en dessous)
npm run build       # build Vite de production
```

La CI GitHub Actions lance **lint → tests → couverture → build** à chaque push et déploie sur GitHub Pages seulement si tout est vert.

### 7.5 Checklist manuelle sur téléphone (en complément)

- [ ] Autorisations demandées au clic sur iOS et Android
- [ ] Le N du compas pointe vers le nord (comparaison avec une boussole de référence, écart ≤ 5°)
- [ ] Rotation de l'écran (portrait ↔ paysage) sans décalage du cap
- [ ] Objet détecté avec la bonne direction cardinale
- [ ] Gestes ✋ ✊ ☝️ reconnus et sans déclenchement en double
- [ ] Refus de la caméra : message clair, l'application ne plante pas

---

## 8. Plan de réalisation pas à pas

Chaque étape se lance dans Claude Code avec **`/etape <numéro>`**, se termine par des tests verts et un commit. Je relis le code et je ne passe à l'étape suivante que lorsque la courante fonctionne (**refactoriser par petits pas, tests verts avant et après**). L'avancement est suivi dans `docs/AVANCEMENT.md`.

| Étape | Contenu | Livrable vérifiable |
|-------|---------|---------------------|
| 0 | Squelette : Vite + TS strict + ESLint + Prettier + Vitest + CI + `INSTRUCTIONS.md` | `npm run lint && npm test` verts, page déployée |
| 1 | Domaine angles : `angleMath`, `Heading`, `CardinalDirection`, `CircularLowPassFilter` + tests | Couverture domaine ≥ 90 % |
| 2 | Ports + `HeadingService` + `AppStateStore` + faux adaptateurs + tests | Tests application verts |
| 3 | `SimulatedOrientationSensor` + `HudView` | Le cap s'affiche et bouge avec les curseurs sur PC |
| 4 | `CompassScene` + `CompassRoseFactory` | Compas 3D qui tourne en simulation |
| 5 | `MediaDeviceCamera` + `DeviceOrientationSensor` + `StartScreenView` | **MVP sur téléphone réel** (P1 terminé) |
| 6 | Géodésie + `NavigationService` + `TargetArrowMesh` + `MiniMapView` + déclinaison | Flèche vers une cible avec la distance |
| 7 | `CocoSsdObjectDetector` + `DetectionService` + `DetectionLabelLayer` | Objets étiquetés avec leur direction |
| 8 | `GestureClassifier` + `GestureStabilizer` + `Ml5HandLandmarkSource` + commandes | Pilotage par gestes |
| 9 | Calibration, gestion d'erreurs complète, README, captures d'écran, vidéo de démo | Projet fonctionnel sur GitHub (P2 terminé) |
| 10 | Bonus : voix, PWA | P3 |

### 8.1 Détails de l'étape 0 (squelette)

Claude Code doit produire, sans code applicatif :

- **`package.json`** (`"type": "module"`) avec les scripts :
  - `dev` : `vite --host` (HTTPS via `@vitejs/plugin-basic-ssl`)
  - `build` : `tsc --noEmit && vite build`
  - `preview` : `vite preview --host`
  - `lint` : `eslint .`
  - `format` : `prettier --write .`
  - `typecheck` : `tsc --noEmit`
  - `test` : `vitest run`
  - `test:watch` : `vitest`
  - `coverage` : `vitest run --coverage`
- **`tsconfig.json`** : `strict`, `noUncheckedIndexedAccess`, `noImplicitReturns`, `target`/`lib` ES2022 + DOM, `moduleResolution: "bundler"`.
- **`vite.config.ts`** : plugin `basicSsl()`, `base: "./"` pour GitHub Pages.
- **`vitest.config.ts`** : environnement `node` par défaut, couverture `v8` sur `src/domain/**` et `src/application/**`, seuils domaine ≥ 90 %, application ≥ 80 %.
- **`eslint.config.js`** : configuration plate, `typescript-eslint` recommandé et les règles du §3.2, appliquées à `src/` et `tests/`. Ignorer `dist/`, `coverage/`, `.claude/`.
- **`.prettierrc`** : `{ "printWidth": 100, "singleQuote": false, "trailingComma": "all" }`.
- **`index.html`** + `src/main.ts` minimal qui affiche « Boussole 3D, prête ».
- Un test bidon dans `tests/unit/` pour vérifier que Vitest tourne, à supprimer à l'étape 1.
- **`.github/workflows/ci.yml`** : Node LTS, `npm ci`, `lint`, `typecheck`, `coverage`, `build`, puis déploiement sur GitHub Pages (branche principale seulement).
- Mise à jour de `docs/AVANCEMENT.md`.

---

## 9. Risques et parades

| Risque | Impact | Parade |
|--------|--------|--------|
| Accès aux capteurs refusé ou absent (iOS, desktop) | Pas de cap | Bouton de démarrage pour l'autorisation, erreurs typées, **mode simulation** |
| Magnétomètre perturbé (métal, aimant de coque) | Cap faux | Indicateur de précision, assistant de calibration (F12) |
| Firefox Android sans orientation absolue | Cap relatif seulement | Détection et message « navigateur non pris en charge, utilisez Chrome » |
| IA trop lente sur mobile | Saccades | Boucle IA séparée et limitée à 5–10 Hz, modèle `lite_mobilenet_v2`, saut d'inférence si la précédente n'est pas finie |
| TensorFlow chargé deux fois (ml5 + tfjs) | Poids de l'application | Basculer vers ml5 `objectDetector` si disponible (§6.1) |
| Code IA incohérent ou trop long | Dette technique | ESLint bloquant en CI, petites étapes, relecture systématique |
| Pas de HTTPS en local | Caméra bloquée | `@vitejs/plugin-basic-ssl` ou test sur le déploiement GitHub Pages |

---

## 10. Definition of Done

Le projet est **terminé** quand :

- [ ] Toutes les fonctionnalités **P1 et P2** fonctionnent sur un téléphone réel (Android et iOS)
- [ ] L'application est **en ligne sur GitHub Pages** et le lien figure dans le README
- [ ] La **CI est verte** : lint sans erreur, tests verts, couverture domaine ≥ 90 % et application ≥ 80 %
- [ ] Les règles de **`INSTRUCTIONS.md`** sont respectées : pas de fonction > 20 lignes, ≤ 3 paramètres, aucun `null` retourné, aucun code commenté
- [ ] Le README contient : description, captures d'écran, instructions d'installation (`npm i`, `npm run dev`), architecture résumée et limites connues
- [ ] La checklist manuelle (§7.5) est entièrement cochée

---

> **Philosophie (reprise de `INSTRUCTIONS.md`)** : le code est lu dix fois plus qu'il n'est écrit. On privilégie la lisibilité et la maintenabilité, pas l'astuce.

---

## 11. Utilisation avec Claude Code

### 11.1 Fichiers de configuration

| Fichier | Rôle | Chargé quand |
|---------|------|--------------|
| `CLAUDE.md` | Résumé du projet : stack, commandes, architecture, façon de travailler, pièges | À chaque session |
| `INSTRUCTIONS.md` | Règles Clean Code (importé par `CLAUDE.md`) | À chaque session |
| `.claude/rules/domain.md` | Code pur, objets valeur, aucun import navigateur | Quand Claude touche `src/domain/` |
| `.claude/rules/application.md` | Injection, commandes/requêtes, store, concurrence | Quand Claude touche `src/application/` ou `src/ports/` |
| `.claude/rules/infrastructure.md` | Adaptateurs minces, iOS/Android, `start`/`stop` | Quand Claude touche `src/infrastructure/` ou `main.ts` |
| `.claude/rules/presentation.md` | Vues en lecture seule, Three.js, Leaflet | Quand Claude touche `src/presentation/` |
| `.claude/rules/tests.md` | AAA, F.I.R.S.T., faux, faux temps | Quand Claude touche `tests/` |
| `.claude/skills/etape/` | Commande `/etape N` : plan → accord → TDD → vérifs → arrêt | Sur demande |
| `.claude/skills/verifier/` | Commande `/verifier` : relecture indépendante, sans modification | Sur demande |
| `.claude/hooks/lint-edited-file.mjs` | Prettier + ESLint après chaque fichier `.ts` modifié | Automatique |
| `.claude/hooks/check-before-stop.mjs` | Typecheck + tests avant que Claude rende la main | Automatique |
| `.claude/settings.json` | Permissions (npm/tests autorisés, `git push` interdit) et hooks | Automatique |
| `docs/AVANCEMENT.md` | Suivi des étapes, tenu à jour par Claude | À chaque `/etape` |

### 11.2 Déroulé type d'une étape

```text
/etape 1          → Claude lit la conception et propose un plan (fichiers, tests)
ok                → Claude écrit les tests (rouges), puis le code (verts), puis refactorise
                    (les hooks relancent ESLint à chaque fichier et les tests à la fin)
/verifier         → relecture indépendante contre INSTRUCTIONS.md, rapport sans modification
                    je teste à la main (PC avec ?simulate, ou téléphone)
commit            → Claude propose puis fait le commit (avec mon accord)
```

### 11.3 Conseils

- Une session Claude Code par étape (ou `/clear` entre deux étapes) pour garder un contexte propre ; `CLAUDE.md` et `docs/AVANCEMENT.md` assurent la continuité.
- Pour une étape délicate (5, 7, 8), utiliser le **mode plan** de Claude Code avant d'accepter les modifications.
- Préférences personnelles (ex. URL du téléphone sur le réseau local) : `CLAUDE.local.md`, ignoré par git.
