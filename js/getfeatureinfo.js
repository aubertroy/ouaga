import { initBaseMap } from './initmap.js';
import { geoServerGetInfoConfig, coucheWMS, cqlFilter } from './config.js';
import { getMap, setMap, addLayer, getLayers } from './mapState.js';
import { zoomDepart } from './config.js';
import { debugWMS } from './utils.js';


// === Variables globales ===
const map = getMap();
let getInfoWMS = null;
let wmsClickHandler = null;

// === Fonction de création/rafraîchissement de la couche WMS ===
function afficherCoucheWMS() {
  console.log(`✅ Chargement WMS avec filtre: ${cqlFilter}`);
  
  // Nettoyer l'existant
  if (getInfoWMS) {
    if (wmsClickHandler) {
      getInfoWMS.off('click', wmsClickHandler);
    }
    map.removeLayer(getInfoWMS);
    map.flyTo([zoomDepart.lat, zoomDepart.lng], zoomDepart.zoom);
  }
  
 
  
  // Créer la nouvelle couche WMS
  getInfoWMS = L.tileLayer.wms(geoServerGetInfoConfig.baseUrl, {
    layers: `${geoServerGetInfoConfig.workspace}:${geoServerGetInfoConfig.layerName}`,
    format: geoServerGetInfoConfig.format,
    transparent: true,
    service: geoServerGetInfoConfig.service,
    version: geoServerGetInfoConfig.version,
    CQL_FILTER: cqlFilter, //cqlFilter,
    env: geoServerGetInfoConfig.env,
    interactive: true,  // Rendre la couche interactive
    styles: 'collet'  // Style par défaut
  });
  // console.log("✅ Couche WMS créée:", getInfoWMS);
  // console.log(geoServerGetInfoConfig);

  debugWMS(getInfoWMS, "getInfoWMS");


  // Ajouter la couche à la carte
  let coucheWMS2 = coucheWMS;
  // Mettre à jour le filtre CQL si nécessaire
  if (cqlFilter) {
    coucheWMS2.setParams({
      CQL_FILTER: cqlFilter
    });
  }
  console.log("✅ Couche WMS existante   -  2:", coucheWMS2);
  addLayer('coucheWMS', coucheWMS2);

  let couches = getLayers();
  console.log("✅ Couches actuelles:", couches);

  // Configurer le gestionnaire de clic pour GetFeatureInfo
  wmsClickHandler = async function(e) {
    console.log("🎯 Clique sur la couche WMS");
    await executeGetFeatureInfo(e.latlng);
  };

  // Ajouter la couche à la carte et configurer les événements
  // setMap(map);
  // addLayer('getInfoWMS', getInfoWMS);

  // Gestionnaire de clic sur la carte
  if (wmsClickHandler) {
    map.off('click', wmsClickHandler);
  }
  
  // wmsClickHandler = async function(e) {
  //   if (getInfoWMS && map.hasLayer(getInfoWMS)) {
  //     console.log("🎯 Clique sur la carte, coordonnées:", e.latlng);
  //     await executeGetFeatureInfo(e.latlng);
  //   }
  // };

    wmsClickHandler = async function(e) {
    if (coucheWMS2 && map.hasLayer(coucheWMS2)) {
      console.log("🎯 Clique sur la carte, coordonnées:", e.latlng);
      await executeGetFeatureInfo(e.latlng);
    }
  };
  
  
  map.on('click', wmsClickHandler);
}

// === Construction de l'URL GetFeatureInfo ===
function construireURLGetFeatureInfo(latlng) {
  if (!map) {
    throw new Error("La carte n'est pas initialisée");
  }

  // Obtenir les dimensions actuelles de la carte
  const taille = map.getSize();
  
  // Convertir lat/lng en coordonnées pixels relatives à la carte
  const point = map.latLngToContainerPoint(latlng);
  
  // Coordonnées pixels avec validation
  let x = Math.floor(point.x);
  let y = Math.floor(point.y);
  
  // Valider et ajuster les coordonnées pixels
  x = Math.max(0, Math.min(x, taille.x - 1));
  y = Math.max(0, Math.min(y, taille.y - 1));
  
  console.log("🎯 Point cliqué:", { latlng, pixels: {x, y} });

  // Obtenir l'étendue de la carte
  const bounds = map.getBounds();
  const sw = bounds.getSouthWest();
  const ne = bounds.getNorthEast();

  // Pour WMS 1.1.1, on utilise l'ordre lon,lat,lon,lat
  const bbox = [
    Math.min(sw.lng, ne.lng),  // minX (longitude min)
    Math.min(sw.lat, ne.lat),  // minY (latitude min)
    Math.max(sw.lng, ne.lng),  // maxX (longitude max)
    Math.max(sw.lat, ne.lat)   // maxY (latitude max)
  ].join(',');

  // Construire les paramètres de la requête
  const params = new URLSearchParams({
    SERVICE: "WMS",
    VERSION: "1.1.1",
    REQUEST: "GetFeatureInfo",
    LAYERS: `${geoServerGetInfoConfig.workspace}:${geoServerGetInfoConfig.layerName}`,
    QUERY_LAYERS: `${geoServerGetInfoConfig.workspace}:${geoServerGetInfoConfig.layerName}`,
    BBOX: bbox,
    FEATURE_COUNT: 1,
    HEIGHT: taille.y,
    WIDTH: taille.x,
    FORMAT: "image/png",
    INFO_FORMAT: "application/json",
    SRS: "EPSG:4326",
    ENV: geoServerGetInfoConfig.env,
    X: x,
    Y: y,
    CQL_FILTER: cqlFilter,
    BUFFER: 10  // Buffer de 5 pixels pour faciliter la sélection
    
  });

  const url = `${geoServerGetInfoConfig.baseUrl}?${params.toString()}`;
  console.log("🔍 GetFeatureInfo URL:", url);
  
  return url;
}

// === Exécution de GetFeatureInfo ===
async function executeGetFeatureInfo(latlng) {
  try {
    const url = construireURLGetFeatureInfo(latlng);
    console.log ("🔍 Exécution GetFeatureInfo:", url);
    const response = await fetch(url);
    
    // Vérifier le type de contenu
    const contentType = response.headers.get('Content-Type');
    
    if (contentType && contentType.includes('xml')) {
      // Traitement des erreurs XML
      const text = await response.text();
      console.error("❌ Erreur GeoServer:", text);
      const match = text.match(/<ServiceException[^>]*>(.*?)<\/ServiceException>/s);
      const errorMsg = match ? match[1].trim() : "Erreur inconnue";
      
      L.popup()
        .setLatLng(latlng)
        .setContent(`<div class="error-popup">❌ ${errorMsg}</div>`)
        .openOn(map);
      return;
    }

    // Traiter la réponse JSON
    const data = await response.json();
    console.log("📦 Réponse GetFeatureInfo:", data);
    
    if (!data.features || data.features.length === 0) {
      L.popup()
        .setLatLng(latlng)
        .setContent("<div>Aucune donnée trouvée à cet endroit</div>")
        .openOn(map);
      return;
    }
    //}

    // Créer le contenu HTML pour le popup
    const content = data.features.map(feature => {
      const props = feature.properties;
      return `
        <div class="feature-info">
          <h4>Forage ${props.forageid || 'N/A'}</h4>
          <p><strong>Teneur Au:</strong> ${props.teneur_or ? props.teneur_or.toFixed(2) + ' g/t' : 'N/A'}</p>
          <p><strong>Profondeur:</strong> ${props.m_de || 'N/A'} m</p>
        </div>
      `;
    }).join('<hr>');

    L.popup()
      .setLatLng(latlng)
      .setContent(content)
      .openOn(map);

  } catch (err) {
    console.error("❌ Erreur GetFeatureInfo:", err);
    L.popup()
      .setLatLng(latlng)
      .setContent(`<div class="error-popup">❌ ${err.message}</div>`)
      .openOn(map);
  }
}

// === Interface de filtrage ===
function createFilterUI() {
  const filtreInput = document.createElement("input");
  filtreInput.type = "text";
  filtreInput.value = cqlFilter;
  filtreInput.placeholder = "Ex: teneur_or>=0.5";
  filtreInput.style = "position:absolute;top:10px;left:10px;z-index:1000;padding:5px;width:220px;";

  const boutonMaj = document.createElement("button");
  boutonMaj.innerText = "Mettre à jour le filtre";
  boutonMaj.style = "position:absolute;top:10px;left:240px;z-index:1000;padding:5px;";

  document.body.appendChild(filtreInput);
  document.body.appendChild(boutonMaj);

  boutonMaj.onclick = function() {
    cqlFilter = filtreInput.value.trim();
    afficherCoucheWMS();
  };
}

// === Gestionnaire du bouton WMS ===
function initGetFeatureInfoButton() {
  const button = document.getElementById('btnGetFeatureInfo');
  if (button) {
    // Style pour le bouton
    const style = document.createElement('style');
    style.textContent = `
      #btnGetFeatureInfo.active {
        background-color: #4CAF50;
        color: white;
      }
    `;
    document.head.appendChild(style);

    button.addEventListener('click', function() {
      // Toggle la couche WMS
      if (getInfoWMS && map.hasLayer(getInfoWMS)) {
        map.removeLayer(getInfoWMS);
        button.classList.remove('active');
        console.log("❌ Couche WMS masquée");
      } else {
        afficherCoucheWMS();
        button.classList.add('active');
        console.log("✅ Couche WMS affichée - Cliquez sur les points pour voir les détails");
      }
    });
    console.log("✅ Gestionnaire bouton WMS initialisé");
  } else {
    console.error("❌ Bouton GetFeatureInfo non trouvé");
  }
}

// === Initialisation ===
document.addEventListener('DOMContentLoaded', () => {
  console.log("➡️ Initialisation de l'interface");
  createFilterUI();
  initGetFeatureInfoButton();
});

// === Export des fonctions publiques ===
export function updateCQLFilter(newFilter) {
  if (newFilter) {
    cqlFilter = newFilter;
    afficherCoucheWMS();
  }
}