
import { getMap, clearLayers, hasLayer } from './mapState.js';
import  {getStatsPanel, updateStatus  } from './utils.js';

export function resetMapView() {
    const map = getMap();
    if (!map) {
        console.error("❌ La carte n'est pas initialisée");
        return;
    }
  console.log (hasLayer('forages'))
  function resetMapView() {
    // Nettoyer toutes les couches
    clearLayers();
    // ... reste du code ...
}  
  resetMapView();
  //let carte = getMap();  
  try {
    // Supprimer les couches existantes
    // if (window.teneurLayer) {
    //   map.removeLayer(window.teneurLayer);
    //   window.teneurLayer = null;
    // }
    // console.log(map.foragesLayer)
    // if (map.foragesLayer) {
    //   map.removeLayer(map.foragesLayer);
    //   map.foragesLayer = null;
    //   console.log (map.foragesLayer)
    //   console.log("✅ couche foragesLayer supprimée");
    // }

    // if (window.clusterGroup) {
    //   map.removeLayer(window.clusterGroup);
    //   window.clusterGroup = null;
    // }

    // Réinitialiser le panneau d'informations
    document.getElementById("point-count").innerHTML = `
      <b>Carte réinitialisée</b><br>
      Aucune donnée affichée.
    `;

    // Recentrer la carte sur la zone d'intérêt
    map.setView([11.59, -9.99], 13);

    console.log("✅ Carte réinitialisée avec succès");
  } catch (err) {
    console.error("❌ Erreur lors de la réinitialisation :", err);
  }
      const message = `
    <p></p>
    <p></p>
    <p></p>
    <p></p>
  `;
  getStatsPanel().innerHTML = message;
  //updateStatus(``);
}

