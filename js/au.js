import { updateStatus, fetchWithCheck, updateStats } from './utils.js';
import { getMap, setMap, addLayer, hasLayer } from './mapState.js';
import { geoServerConfig, paramsForages } from './config.js';

document.getElementById("btnFilter").addEventListener("click", () => {
  const cutoff = parseFloat(document.getElementById("cutoff").value);
  chargerTeneursOr(cutoff);
});

// ============================
//  Variables globales
// ============================
let foragesAu;
let map = getMap();

if (foragesAu) map.removeLayer(foragesAu);
setMap(map); // Met à jour l'état de la carte

//const map = initBaseMap(); // retourne une vraie carte
async function chargerTeneursOr(cutoff) {
  
  const cql = `teneur_or >= ${cutoff}`;


   let params = paramsForages
  // On ajoute le CQL à la fin manuellement encodé
 
  const testUrl = `${geoServerConfig.baseUrl}/wfs?${params.toString()}&CQL_FILTER=${encodeURIComponent(cql)}`;
  console.log("🔍 URL finale:", testUrl);

  let data;

  try {
    data = await fetchWithCheck(testUrl);
    console.log("✅ WFS OK:", data.features?.length, "features reçues");
    updateStatus(`✅ ${data.features.length} forages reçus`);
    //afficherForages(data);
      } 
   catch (err) {
    console.error("Erreur WFS:", err);
    updateStatus(`❌ Erreur WFS : ${err.message}`);
        }
      

  
  // ✅ Création de la couche Leaflet
  foragesAu = L.geoJSON(data, {
    pointToLayer: (feature, latlng) => {
      const val = feature.properties.teneur_or ?? 0;
      const color = val <= 0.5 ? "yellow" : val <= 1 ? "orange" : val <= 2 ? "brown" : val <= 3 ? "red" : "red";
      return L.circleMarker(latlng, {
        radius: 6,
        fillColor: color,
        color: "#555",
        weight: 1,
        fillOpacity: 0.8
      });
    },
    onEachFeature: (feature, foragesAu) => {
      const p = feature.properties;
      foragesAu.bindPopup(`
        <div>
          <b>Forage:</b> ${p.forageid ?? "?"}<br>
          <b>Échantillon:</b> ${p.echnid ?? "?"}<br>
          <b>Teneur or:</b> ${p.teneur_or != null ? p.teneur_or.toFixed(2) : "n/a"} g/t<br>
          <b>Profondeur:</b> ${p.m_de ?? "?"} m
        </div>
      `);
    }
  });

  if (!(foragesAu instanceof L.Layer)) {
    console.error("❌ La couche créée n’est pas valide:", foragesAu);
    return;
  }

  //foragesAu.addTo(map)
  
  addLayer('foragesAu', foragesAu);
  console.log (hasLayer('foragesAu'))

  //window.teneurLayer = foragesAu;

  if (data.features.length > 0)
        map = getMap().fitBounds(foragesAu.getBounds().pad(0.25));
  updateStats(data.features);
  setMap(map); // Met à jour l'état de la carte 
}

