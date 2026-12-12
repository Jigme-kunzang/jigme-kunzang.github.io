---
paths:
  - "src/presentation/**/*.ts"
  - "src/presentation/**/*.css"
  - "index.html"
---

# Règles pour `src/presentation/`

- Les vues **lisent** l'état (`AppStateStore.subscribe`) et dessinent. Elles ne calculent pas
  d'angle ni de distance et ne modifient jamais l'état directement : elles appellent une
  méthode de l'application ou une commande.
- Pas de chaînes d'appels profondes (`a.b().c().d()`) : la vue reçoit ce qu'il lui faut.
- Three.js :
  - `WebGLRenderer({ alpha: true, antialias: true })` transparent au-dessus de la `<video>`.
  - Une seule boucle `renderer.setAnimationLoop()` dans `CompassScene`.
  - Construction des maillages dans des fabriques (`CompassRoseFactory`), composition et pas
    d'héritage de classes Three.js.
  - `dispose()` des géométries, matériaux et textures dans `stop()`.
  - Étiquettes des objets détectés avec `CSS2DRenderer`.
- Leaflet : tuiles OpenStreetMap avec l'attribution affichée.
- Interface en français, lisible en plein soleil (contraste élevé), cibles tactiles ≥ 44 px.
- L'écran de démarrage (`StartScreenView`) est le seul point qui déclenche les demandes
  d'autorisation (obligatoire sur iOS).
