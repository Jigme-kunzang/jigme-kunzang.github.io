# 🧭 Boussole 3D intelligente

Application web mobile qui affiche le **flux de la caméra arrière** et y superpose une
**boussole 3D en réalité augmentée** (Three.js), avec une couche d'**IA exécutée dans le
navigateur** :

- un compas 3D gradué qui suit le **cap réel** du téléphone et s'incline avec lui ;
- une **flèche 3D vers une cible** choisie sur la carte, avec sa distance et son relèvement ;
- une **mini-carte** OpenStreetMap avec la position et le cône de vision ;
- la **détection d'objets** (COCO-SSD) : chaque objet vu est étiqueté avec sa direction
  cardinale (« personne · 45° NE ») ;
- le **pilotage par gestes de la main** (ml5 handPose), sans toucher l'écran ;
- en bonus, la **commande vocale** (« cap ? », « cible tour Eiffel ») et l'**installation
  comme application** (PWA, fonctionne hors ligne).

Les images de la caméra sont analysées **sur le téléphone** et n'en sortent jamais. La
commande vocale, elle, utilise la reconnaissance du navigateur : sur Chrome, l'audio est
envoyé aux serveurs de Google pendant l'écoute (bouton 🎤 uniquement).

**Démo en ligne** : `https://<utilisateur>.github.io/<dépôt>/` *(à remplacer après le premier
déploiement GitHub Pages)*

**Vidéo de démonstration** : *(à ajouter)*

> Le code est entièrement généré par IA (Claude Code), guidé et relu pas à pas.
> Conception détaillée : [`docs/CONCEPTION.md`](docs/CONCEPTION.md) ·
> avancement : [`docs/AVANCEMENT.md`](docs/AVANCEMENT.md).

## Captures d'écran

| Démarrage | Navigation vers une cible | Assistant de calibration |
|:---:|:---:|:---:|
| ![Écran de démarrage](docs/captures/demarrage.png) | ![Flèche 3D vers la cible et mini-carte](docs/captures/navigation.png) | ![Assistant « faites un 8 »](docs/captures/calibration.png) |

*Captures prises sur PC en mode simulation, avec la caméra factice de Chrome (fond vert).*

## Fonctionnalités

| | Fonctionnalité | Détail |
|---|---|---|
| F1 | Écran de démarrage | Les autorisations (boussole, caméra, position) sont demandées au clic, comme l'exige iOS |
| F2 | Caméra plein écran | Caméra arrière en fond |
| F3–F4 | Cap magnétique lissé | iOS `webkitCompassHeading`, Android `deviceorientationabsolute`, correction de la rotation de l'écran, filtre passe-bas **circulaire** (pas de saut 359° → 0°) |
| F5 | Compas 3D en AR | Disque gradué N/E/S/O qui tourne avec le cap et s'incline avec le téléphone |
| F6 | HUD | Cap, point cardinal (16 secteurs), précision, nord utilisé |
| F7 | Vrai nord | Déclinaison magnétique (modèle WMM) à partir de la position GPS |
| F8–F9 | Navigation et mini-carte | Cible choisie sur la carte, distance (Haversine), relèvement, flèche 3D, cône de vision |
| F10 | Détection d'objets | COCO-SSD `lite_mobilenet_v2` à ~6 Hz, étiquettes 3D avec la direction cardinale |
| F11 | Gestes | ✋ main ouverte : pause/reprise · ✊ poing : verrouiller la direction droit devant · ☝️ index levé : recalibrer |
| F12 | Calibration | Assistant « décrivez un 8 » quand la précision dépasse ±25° (ou à la demande par geste) |
| F13 | Mode simulation | Curseurs cap / tangage / roulis / précision pour tester sur PC |
| F14 | Commande vocale | Bouton 🎤 : « cap ? », « cible tour Eiffel », « pause », « verrouille », « recalibre », « efface la cible » ; réponse affichée et prononcée |
| F15 | PWA | Installable (« Ajouter à l'écran d'accueil »), application et modèles d'IA mis en cache pour fonctionner hors ligne |

## Installation et lancement

Prérequis : Node.js 22.13 ou plus récent (24 LTS conseillé), exigé par Vitest et ESLint.

```bash
npm i
npm run dev
```

- Sur le PC : ouvrez l'adresse `https://localhost:5173/` (le mode simulation s'active
  automatiquement sans capteur, ou avec `?simulate` dans l'adresse).
- Sur le téléphone (même Wi-Fi) : ouvrez l'adresse **Network** affichée par Vite
  (`https://192.168.x.x:5173/`) et acceptez le certificat auto-signé. La caméra, le GPS et la
  boussole exigent **HTTPS**.
- Navigateurs pris en charge : **Chrome (Android)** et **Safari (iPhone)**.

Les lieux reconnus par la commande vocale (tour Eiffel, Notre-Dame, Arc de Triomphe,
Sacré-Cœur, Louvre) se modifient dans `src/config/appConfig.ts` (`namedPlaces`).

Le mode hors ligne n'est actif que sur le build de production (`npm run build` puis
`npm run preview`, ou GitHub Pages) : le service worker est désactivé avec `npm run dev`.

### Commandes

| Commande | Rôle |
|---|---|
| `npm run dev` | Serveur HTTPS local, accessible depuis le téléphone |
| `npm run lint` | ESLint (règles de `INSTRUCTIONS.md` : fonctions ≤ 20 lignes, ≤ 3 paramètres…) |
| `npm run typecheck` | TypeScript strict sans émission |
| `npm test` | Tests unitaires Vitest |
| `npm run coverage` | Couverture avec seuils (domaine ≥ 90 %, application ≥ 80 %) |
| `npm run build` | Build de production dans `dist/` |

La CI GitHub Actions (`.github/workflows/ci.yml`) lance lint, typecheck, couverture et build à
chaque push, puis déploie `dist/` sur GitHub Pages depuis `main`
(*Settings > Pages > Source : GitHub Actions*).

## Architecture

Architecture **ports et adaptateurs** (hexagonale) en TypeScript strict, sans framework d'UI :

```
src/
  main.ts            racine de composition : seul endroit qui instancie les adaptateurs
  config/            constantes (champ de vision, cadences IA, seuils)
  shared/errors/     erreurs typées avec un message qui dit quoi faire
  domain/            calculs purs : angles, géodésie, filtre, détection, gestes, calibration
  ports/             interfaces : OrientationSensor, PositionProvider, ObjectDetector,
                     HandLandmarkSource, Scheduler…
  application/       services (cap, navigation, détection, gestes), AppStateStore, commandes
  infrastructure/    adaptateurs : capteurs du navigateur, GPS, WMM, TensorFlow.js, ml5
  presentation/      Three.js, HUD, Leaflet (lecture seule de l'état)
tests/
  fakes/             faux adaptateurs (capteur, GPS, détecteur, main, horloge)
  fixtures/          lieux, points de la main (JSON)
  unit/              miroir de src/domain, src/application et src/shared
```

- Le **domaine** n'importe rien d'autre que lui-même : tout se teste en quelques millisecondes,
  sans navigateur, caméra ni modèle d'IA.
- L'**état global** est immuable (`AppStateStore`) ; les vues s'y abonnent.
- Les boucles d'IA tournent à cadence fixe, séparées de `requestAnimationFrame`, et ne lancent
  jamais une inférence tant que la précédente n'est pas finie.
- Les gestes déclenchent des **commandes** via une table `Map<Gesture, Command>` (pas de `switch`).

## Limites connues

- **TensorFlow.js est chargé deux fois** : ml5 1.5 embarque sa propre copie et ne fournit pas
  `objectDetector`, la détection utilise donc `@tensorflow/tfjs` + COCO-SSD. Les deux sont
  chargés à la demande après « Démarrer » (~1,5 Mo compressés au total) ; la console affiche
  des avertissements « kernel already registered » sans conséquence.
- Le **premier lancement** a besoin du réseau pour télécharger les modèles (COCO-SSD, handPose)
  et les tuiles de la carte.
- **Firefox Android** ne fournit pas l'orientation absolue : un message invite à utiliser Chrome.
- Android ne donne pas la précision du magnétomètre : l'assistant de calibration n'y apparaît
  qu'à la demande (geste ☝️). Le cap reste sensible au métal et aux coques aimantées.
- **Hors ligne** : tout est mis en cache pendant la première utilisation en ligne (application
  et modèles d'IA) ; les tuiles de carte ne sont pas mises en cache volontairement, et la
  commande vocale de Chrome a besoin d'Internet. Avec le certificat auto-signé de
  `npm run preview`, le navigateur peut refuser le service worker (un message le signale).
- COCO-SSD ne reconnaît que 80 catégories d'objets courants ; la direction d'un objet est
  celle du centre de son cadre, la distance n'est pas estimée.
- `.npmrc` contient `ignore-scripts=true` : le script `postinstall` de ml5 échoue
  (dépendance `patch-package` non déclarée) et aucun paquet du projet n'a besoin de script
  d'installation. `npm audit` signale des vulnérabilités dans des dépendances déclarées par ml5
  (non incluses dans le bundle, ml5 étant livré précompilé).

## Crédits

[Three.js](https://threejs.org/) · [TensorFlow.js](https://www.tensorflow.org/js) et
[COCO-SSD](https://github.com/tensorflow/tfjs-models/tree/master/coco-ssd) ·
[ml5.js](https://ml5js.org/) · [Leaflet](https://leafletjs.com/) ·
cartes © [contributeurs OpenStreetMap](https://www.openstreetmap.org/copyright) ·
[geomagnetism](https://www.npmjs.com/package/geomagnetism) (modèle WMM).
