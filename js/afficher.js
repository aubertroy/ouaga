// ============================
//  Import des dépendances
// ============================
import { updateStats } from './utils.js';
import { getMap, setMap, addLayer, hasLayer } from './mapState.js';

// ============================
//  Variables globales
// ============================
let foragesLayer;
let map = getMap();
// ============================
//  Fonction d'affichage
// ============================
export function afficherForages(data) {
  if (foragesLayer) map.removeLayer(foragesLayer);

  foragesLayer = L.geoJSON(data, {
    pointToLayer: (feature, latlng) => {
      const val = feature.properties.teneur_or || 0;
      const color = val <= 0.5 ? "yellow" : val <= 2 ? "orange" : "red";
      return L.circleMarker(latlng, {
        radius: 6,
        fillColor: color,
        color: "#555",
        weight: 1,
        fillOpacity: 0.8
      });
     
    },
    onEachFeature: (feature, layer) => {
      const p = feature.properties;
      layer.bindPopup(`
        <div>
          <b>Forage:</b> ${p.forageid ?? "?"}<br>
          <b>Échantillon:</b> ${p.echnid ?? "?"}<br>
          <b>Teneur or:</b> ${p.teneur_or != null ? p.teneur_or.toFixed(2) : "n/a"} g/t<br>
          <b>Profondeur:</b> ${p.m_de ?? "?"} m
        </div>
      `);
      
    }
  }).addTo(getMap());
  
  addLayer('forages', foragesLayer);
  console.log (hasLayer('forages'))
    // Ajuste la carte
  
  if (data.features.length > 0)
      map = getMap().fitBounds(foragesLayer.getBounds().pad(0.25));

  // Calcul et affichage des statistiques
  updateStats(data.features);
  setMap(map); // Met à jour l'état de la carte  


}
// ============================
