// ============================
//  Initialisation de la carte
// ============================
import { initBaseMap } from './initmap.js';


// Initialiser la carte
const map = initBaseMap();

// Affiche les coordonnées de la souris
map.on("mousemove", function (e) {
  const { lat, lng } = e.latlng;
  document.getElementById("coords").innerHTML = formatCoordinates(lat, lng);
});

// ============================
//  Import de la configuration
// ============================

import { geoServerConfig } from './config.js';

// ============================
//  Imports
// ============================

import formatCoordinates, { 
  updateStatus, 
  updateInfoPanel,
  calculateStats,
  fetchWithCheck
} from './utils.js';


// ============================
//  Colonnes disponibles
// ============================

async function testColumnAvailability() {
  const schemaParams = new URLSearchParams({
    service: "WFS",
    version: "1.0.0",
    request: "DescribeFeatureType",
    typeName: `${geoServerConfig.workspace}:${geoServerConfig.layerName}`,
    outputFormat: "application/json"
  });

  const schemaUrl = `${geoServerConfig.baseUrl}/ows?${schemaParams.toString()}`;
  console.log("Schema URL:", schemaUrl);

  try {
    const res = await fetch(schemaUrl);
    const schema = await res.json();

    const cols = schema.featureTypes[0].properties.map(p => p.name);
    updateInfoPanel(`<strong>Colonnes disponibles :</strong><br>${cols.join("<br>")}`);
  } catch (err) {
    updateInfoPanel(`❌ Erreur : ${err.message}`);
  }
}
// Ajouter le gestionnaire d'événements pour le bouton
document.getElementById('btnColonnesdisponibles').addEventListener('click', testColumnAvailability);

// ============================
//  Calcul des statistiques
// ============================

function updateStats(features) {
  if (!features || features.length === 0) {
    document.getElementById("stats-content").innerHTML = "<p>Aucune donnée.</p>";
    return;
  }

  const vals = features
    .map(f => f.properties.teneur_or)
    .filter(v => v != null && !isNaN(v));

  const total = vals.length;
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  const avg = vals.reduce((a, b) => a + b, 0) / total;

  document.getElementById("stats-content").innerHTML = `
    <p><b>Total:</b> ${total}</p>
    <p><b>Moyenne:</b> ${avg.toFixed(2)}</p>
    <p><b>Min:</b> ${min.toFixed(2)}</p>
    <p><b>Max:</b> ${max.toFixed(2)}</p>
  `;
}

