// Points de référence : [latitude, longitude]
const NICE = [43.7009, 7.2683];
const MIAMI = [25.7617, -80.1918];
const BERMUDES = [32.2949, -64.782];
const SAN_JUAN = [18.4655, -66.1057];

const TOKEN_STADIA = "eed6a6b4-d171-43e4-8215-e5f8490b4245";

function afficher(id, texte) {
  document.getElementById(id).textContent = texte;
}

// ----- Fonds de carte -----

const osm = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
});

function fondStamen(style, extension, zoomMax) {
  return L.tileLayer(
    `https://tiles.stadiamaps.com/tiles/${style}/{z}/{x}/{y}.${extension}?api_key=${TOKEN_STADIA}`,
    {
      maxZoom: 19,
      maxNativeZoom: zoomMax,
      attribution:
        '&copy; <a href="https://stadiamaps.com/">Stadia Maps</a> ' +
        '&copy; <a href="https://stamen.com/">Stamen Design</a> ' +
        '&copy; <a href="https://openmaptiles.org/">OpenMapTiles</a> ' +
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }
  );
}

const fonds = {
  "OpenStreetMap": osm,
  "Stamen Toner": fondStamen("stamen_toner", "png", 19),
  "Stamen Terrain": fondStamen("stamen_terrain", "png", 18),
  "Stamen Watercolor": fondStamen("stamen_watercolor", "jpg", 16),
};

// La carte est centrée sur Nice en attendant la géolocalisation
const map = L.map("map", { layers: [osm] }).setView(NICE, 13);

// Menu en haut à droite pour changer de carte
L.control.layers(fonds).addTo(map);

// ----- Marqueur sur Nice -----

L.marker(NICE).addTo(map).bindPopup("Nice (centre ville)");

// ----- Triangle des Bermudes -----

const triangle = L.polygon([MIAMI, BERMUDES, SAN_JUAN], { color: "red" })
  .addTo(map)
  .bindPopup("Triangle des Bermudes");

document.getElementById("voir-bermudes").onclick = () => map.fitBounds(triangle.getBounds());

// ----- Géolocalisation -----

const options = {
  enableHighAccuracy: true,
  timeout: 15000,
  maximumAge: 0,
};

function success(pos) {
  const { latitude, longitude, accuracy } = pos.coords;
  const maPosition = [latitude, longitude];
  const precision = Math.round(accuracy);

  afficher(
    "position",
    `Votre position : ${latitude.toFixed(5)}, ${longitude.toFixed(5)} (précision : ${precision} m)`
  );

  map.setView(maPosition, 13);

  // Cercle dont le rayon est la précision de la mesure, en mètres
  L.circle(maPosition, { radius: accuracy, color: "orange" }).addTo(map);

  L.marker(maPosition)
    .addTo(map)
    .bindPopup(`<b>Vous êtes ici</b><br>Précision : ${precision} m`)
    .openPopup();

  const bouton = document.getElementById("voir-position");
  bouton.onclick = () => map.setView(maPosition, 13);
  bouton.disabled = false;
}

function error(err) {
  console.warn(`ERROR(${err.code}): ${err.message}`);
  afficher("position", `Position indisponible : ${err.message}. La carte reste centrée sur Nice.`);
}

if ("geolocation" in navigator) {
  navigator.geolocation.getCurrentPosition(success, error, options);
} else {
  afficher("position", "La géolocalisation n'est pas disponible sur ce navigateur.");
}
