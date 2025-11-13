// Gestionnaire d'état global pour la carte et ses couches
let mapInstance = null;
let layers = new Map(); // Stockage des couches par identifiant

export function setMap(map) {
    mapInstance = map;
    // Réinitialiser les couches si la carte est réinitialisée
    //layers.clear();
}

export function getMap() {
    return mapInstance;
}

// Gestion des couches
export function addLayer(id, layer) {
    if (!mapInstance) {
        console.error("❌ La carte n'est pas initialisée");
        return false;
    }
    
    // Si une couche avec cet ID existe déjà, on la retire
    if (layers.has(id)) {
        mapInstance.removeLayer(layers.get(id));
    }
    
    // Ajouter la nouvelle couche
    layers.set(id, layer);
    layer.addTo(mapInstance);
    return true;
}

export function removeLayer(id) {
    if (!mapInstance || !layers.has(id)) return false;
    
    const layer = layers.get(id);
    mapInstance.removeLayer(layer);
    layers.delete(id);
    return true;
}

export function getLayer(id) {
    return layers.get(id);
}

export function getLayers() {
    // Retourne un objet avec la liste des couches et leurs identifiants
    const layersList = {};
    layers.forEach((layer, id) => {
        layersList[id] = {
            visible: mapInstance ? mapInstance.hasLayer(layer) : false,
            type: layer.options ? layer.options.layers || layer.options.type : 'unknown'
        };
    });
    return layersList;
}

export function clearLayers() {
    if (!mapInstance) return;
    
    layers.forEach(layer => {
        mapInstance.removeLayer(layer);
    });
    layers.clear();
}

// Utilitaire pour vérifier l'existence d'une couche
export function hasLayer(id) {
    return layers.has(id);
}