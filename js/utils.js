
// ============================
//  Fonctions utilitaires
// ============================

/**
 * Fonction pour vérifier et traiter une réponse fetch
 * @param {string} url - L'URL à appeler
 * @param {Object} options - Options pour fetch (optionnel)
 * @returns {Promise<Object>} Les données JSON nettoyées
 * @throws {Error} Si la requête échoue ou si les données sont invalides
 */
import { getMap, setMap, addLayer } from "./mapState.js";
import { geoServerConfig, paramsForages } from './config.js';

let map = getMap();


export async function fetchWithCheck(url, options = {}) {
  try {
    // Log de l'URL pour le debugging
    console.log("🌐 Fetching URL:", url);
    
    // Faire la requête
    const response = await fetch(url, options);
    
    // Vérifier si la réponse est ok (status 200-299)
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    // Obtenir le texte de la réponse
    const responseText = await response.text();
    
    // Vérifier le Content-Type de la réponse
    const contentType = response.headers.get('Content-Type');
    console.log('Content-Type:', contentType);

    // Vérifier si la réponse contient du XML
    if (responseText.includes('<?xml')) {
      const xmlIndex = responseText.indexOf('<?xml');
      
      // Log la réponse XML pour le débogage
      console.log('Début de la réponse XML:', responseText.substring(0, 200));
      
      // Si c'est au début, c'est une réponse XML - essayons de trouver un message d'erreur
      if (xmlIndex === 0) {
        // Chercher un message d'erreur dans le XML
        const errorMatch = responseText.match(/<ExceptionText>(.*?)<\/ExceptionText>/);
        const message = errorMatch ? errorMatch[1] : 'Raison inconnue';
        throw new Error(`Reçu du XML au lieu du JSON. Erreur: ${message}`);
      }
      
      // Sinon, on essaie de récupérer le JSON valide avant le XML
      const lastValidJson = responseText.substring(0, xmlIndex);
      
      // Chercher la dernière feature complète
      const lastFeatureEnd = lastValidJson.lastIndexOf('}},');
      if (lastFeatureEnd === -1) {
        console.error('Contenu XML reçu:', responseText);
        throw new Error('Aucune feature complète trouvée dans la réponse partielle');
      }

      // Reconstruire un JSON valide
      try {
        const cleanedJson = lastValidJson.substring(0, lastFeatureEnd + 2) + ']}';
        const data = JSON.parse(cleanedJson);
        
        // Vérifier que nous avons une structure valide
        if (!data.features || !Array.isArray(data.features)) {
          throw new Error('Invalid GeoJSON structure');
        }

        console.log(`Récupéré ${data.features.length} features depuis la réponse partielle`);
        return data;
      } catch (error) {
        console.error('Contenu partiel:', lastValidJson);
        throw new Error(`Could not parse partial JSON response: ${error.message}`);
      }
    }
    
    // Essayer de parser le JSON
    try {
      const data = JSON.parse(responseText);
      
      // Vérifier la structure du JSON
      if (!data.features || !Array.isArray(data.features)) {
        console.error("Structure invalide:", data);
        throw new Error('Invalid GeoJSON structure: missing or invalid features array');
      }

      console.log("✅ Fetch successful:", {
        url,
        totalFeatures: data.features.length,
        firstFeature: data.features[0]?.properties?.forageid || 'N/A'
      });
      
      return data;
    } catch (error) {
      // Log les premiers caractères de la réponse pour le débogage
      console.error("❌ JSON Parse Error:", error);
      console.error("Début de la réponse:", responseText.substring(0, 200));
      console.error("Fin de la réponse:", responseText.substring(responseText.length - 200));
      
      throw new Error(`Invalid JSON response: ${error.message}`);
    }
  } catch (error) {
    console.error("❌ Fetch Error:", error);
    throw error; // Re-throw pour que l'appelant puisse gérer l'erreur
  }
}

// Fonction pour mettre à jour le statut
export function updateStatus(message) {
  const status = document.getElementById("status");
  if (status) status.innerHTML = message;
}

// Fonction utilitaire pour obtenir le panneau de statistiques
export function getStatsPanel() {
  return document.getElementById("stats-content");
}

// Fonction pour mettre à jour le panneau d'information
export function updateInfoPanel(message) {
  const panel = getStatsPanel();
  if (panel) panel.innerHTML = message;
}

// Fonction pour calculer et afficher les statistiques
export function updateStats(features) {
  const panel = getStatsPanel();
  if (!panel) return;

  if (!features || features.length === 0) {
    panel.innerHTML = "<p>Aucune donnée.</p>";
    return;
  }

  // Filtrer et calculer les statistiques pour les teneurs en or
  const vals = features
    .map(f => f.properties?.teneur_or)
    .filter(v => v != null && !isNaN(v));

  if (vals.length === 0) {
    panel.innerHTML = "<p>Aucune donnée de teneur valide.</p>";
    return;
  }

  const total = vals.length;
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  const avg = vals.reduce((a, b) => a + b, 0) / total;

  // Mettre à jour le panneau avec les statistiques
  const message = `
    <p><b>Nombre d'échantillons:</b> ${total}</p>
    <p><b>Teneur moyenne:</b> ${avg.toFixed(2)} g/t</p>
    <p><b>Teneur min:</b> ${min.toFixed(2)} g/t</p>
    <p><b>Teneur max:</b> ${max.toFixed(2)} g/t</p>
  `;
  panel.innerHTML = message;
}

// Fonction pour calculer les statistiques
export function calculateStats(features) {
  if (!features || features.length === 0) {
    return {
      total: 0,
      min: 0,
      max: 0,
      avg: 0
    };
  }

  const vals = features
    .map(f => f.properties.teneur_or)
    .filter(v => v != null && !isNaN(v));

  const total = vals.length;
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  const avg = vals.reduce((a, b) => a + b, 0) / total;

  return {
    total,
    min: min.toFixed(2),
    max: max.toFixed(2),
    avg: avg.toFixed(2)
  };
}

// On peut aussi exporter une fonction par défaut
export default function formatCoordinates(lat, lng) {
  return `Lat: ${lat.toFixed(5)}, Lng: ${lng.toFixed(5)}`;
}

let params

async function forageWMS(map, options) {
    // Valeurs par défaut
    const defaults = {
        url: "http://localhost:8080/geoserver/ows?",
        urlWFS: "http://localhost:8080/geoserver",
        layerName: "ouaga:collets2",                // ex: "ouaga:vw_teneurs_au"
        format: "image/png",
        transparent: true,
        version: "1.1.1",
        cql_filter: null,             // ex: "au>=5"
        opacity: 0.7,
        zIndex: 5,
        srsName: "EPSG:4326",
        maxFeatures: 1000, // Réduit pour éviter les timeouts
        style: feature => ({         // style WFS
            color: "#ff7800",
            weight: 2,
            fillOpacity: 0.2
        }),
    };

    // Fusion des options fournies
    //const params = { ...defaults, ...options };
    params = defaults;
    console.log ("🔧 Paramètres WMS:", params);
    console.log ("🔧 Paramètres WMS:", params.layerName);
    


    if (!params.layerName) {
        console.error("❌ Aucun nom de couche spécifié (layerName).");
        return null;
    }

    // Construction des paramètres WMS
    const wmsParams = {
        layers: params.layerName,
        format: params.format,
        transparent: params.transparent,
        version: params.version,
        opacity: params.opacity,
        zIndex: params.zIndex
    };

    // Si un filtre est fourni
    if (params.cql_filter) {
        wmsParams.CQL_FILTER = params.cql_filter;
    }

    // Création de la couche WMS
    const forageWMS = L.tileLayer.wms(params.url, wmsParams);

    // Ajout à la carte
    //forageWMS.addTo(map);
    addLayer('forageWMS', forageWMS);

    console.log(`✅ Couche WMS ajoutée : ${params.layerName} ${params.cql_filter ? "(avec filtre)" : "(sans filtre)"}`);
    //return forageWMS;
    

    
    // === 2️⃣ Charger les entités WFS ===
    try {
        let params = paramsForages
        let wfsUrl = `${params.urlWFS}/wfs?service=WFS&version=1.0.0&request=GetFeature` +
                     `&typeName=${encodeURIComponent(params.layerName)}` +
                     `&outputFormat=application/json&srsName=EPSG:4326`;

        console.log("🔍 URL WFS:", wfsUrl);
        const testUrl = `${geoServerConfig.baseUrl}/wfs?${params.toString()}`;
        console.log("🔍 URL de test WFS:", testUrl);
        if (params.cql_filter) {
            wfsUrl += `&CQL_FILTER=${encodeURIComponent(params.cql_filter)}`;
        }

        const response = await fetch(testUrl);
        if (!response.ok) throw new Error(`Erreur WFS: ${response.statusText}`);

        const geojson = await response.json();

        const wfsLayer = L.geoJSON(geojson, {
            style: params.style,
            onEachFeature: function (feature, layer) {
                if (params.popupProperty && feature.properties[params.popupProperty]) {
                    layer.bindPopup(
                        `<b>${params.popupProperty}</b>: ${feature.properties[params.popupProperty]}`
                    );
                }
            }
        }).addTo(map);

        console.log(`✅ Couche ${params.layerName} ajoutée (WMS + ${geojson.features.length} features WFS)`);
        //return { wmsLayer, wfsLayer };
    } catch (err) {
        console.error("❌ Erreur lors du chargement WFS:", err);
        //return { wmsLayer, wfsLayer: null };
    }
    
}
document.getElementById('btnForageWMS').addEventListener('click', () => forageWMS(map));
//, { cql_filter: params.cql_filter }


//Dans Leaflet, les paramètres WMS sont gérés dans les options
//  de la couche et ne peuvent pas être
//  modifiés directement comme une propriété simple.

//Pour mettre à jour les paramètres WMS, 
// vous devez utiliser la méthode setParams() de Leaflet.

function updateWMSFilter(newFilter) {
    if (coucheWMS2) {
        coucheWMS2.setParams({
            CQL_FILTER: newFilter
        });
    }
}

export function debugWMS(layer, name = "WMS layer") {
  if (!layer || !layer.wmsParams) {
    console.warn(`⚠️ Impossible de lire les paramètres du ${name}`);
    return;
  }

  // Construit l’URL complète à partir de la base et des paramètres
  const url = layer._url + L.Util.getParamString(layer.wmsParams, layer._url);

  console.group(`🔍 Debug ${name}`);
  console.log("➡️ URL complète :", url);
  console.log("🌐 Base URL :", layer._url);
  console.log("📦 Paramètres :", layer.wmsParams);
  console.groupEnd();
}
