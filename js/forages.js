import { geoServerConfig, paramsForages } from './config.js';
import { updateStatus, fetchWithCheck } from './utils.js';
import { afficherForages } from './afficher.js';


async function testGeoServerDirect() {
  

  let params = paramsForages

  const testUrl = `${geoServerConfig.baseUrl}/wfs?${params.toString()}`;
  console.log("➡️ Test WFS URL:", testUrl);
  updateStatus(`Connexion à <b>${geoServerConfig.layerName}</b> en cours...`);

  try {
    const data = await fetchWithCheck(testUrl);
    console.log("✅ WFS OK:", data.features?.length, "features reçues");
    updateStatus(`✅ ${data.features.length} forages reçus`);
    afficherForages(data);
  } catch (err) {
    console.error("Erreur WFS:", err);
    updateStatus(`❌ Erreur WFS : ${err.message}`);
  }
}

// Ajouter le gestionnaire d'événements pour le bouton
document.getElementById('btnTestGeoServer').addEventListener('click', testGeoServerDirect);