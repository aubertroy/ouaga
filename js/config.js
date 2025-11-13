// ============================
//  Configuration globale
// ============================

export let cqlFilter = "teneur_or>=.5";

const geoServerConfig = {
  baseUrl: "http://localhost:8080/geoserver",
  workspace: "ouaga",
  layerName: "vw_teneurs_au",
  outputFormat: "application/json",
  maxFeatures: 10000
};

const geoServerGetInfoConfig = {
  baseUrl: "http://localhost:8080/geoserver/wms",  // Changé en WMS spécifique
  workspace: "ouaga",
  service: "WMS",
  version: "1.1.1",
  layerName: "vw_teneurs_au",
  format: "image/png",  // Format pour la couche WMS
  infoFormat: "application/json",  // Format pour GetFeatureInfo
  env: "teneur_or:.5"  // Variable d'environnement pour le style
};

 const paramsForages = new URLSearchParams({
    // service: "WFS",
    // version: "1.0.0",
    service: "WFS",
    version: "1.0.0",
    request: "GetFeature",
    typeName: `${geoServerConfig.workspace}:${geoServerConfig.layerName}`,
    outputFormat: "application/json",
    srsName: "EPSG:4326",
    //maxFeatures: 1000 // Réduit pour éviter les timeout
  });

 
  // Créer la nouvelle couche WMS
  const coucheWMS = L.tileLayer.wms(geoServerGetInfoConfig.baseUrl, {
    layers: `${geoServerGetInfoConfig.workspace}:${geoServerGetInfoConfig.layerName}`,
    format: geoServerGetInfoConfig.format,
    transparent: true,
    service: geoServerGetInfoConfig.service,
    version: geoServerGetInfoConfig.version,
    CQL_FILTER: cqlFilter,
    env: geoServerGetInfoConfig.env,
    interactive: true,
    styles: 'collet'  // Rendre la couche interactive
  });


// Exporter la configuration pour pouvoir l'utiliser dans d'autres fichiers
export { geoServerConfig, paramsForages, geoServerGetInfoConfig, 
         coucheWMS, zoomDepart};

const zoomDepart = {
  lat: 11.75,
  lng: -10.11,
  zoom: 13
  , 
};
