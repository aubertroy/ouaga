       import { setMap } from './mapState.js';

export function initBaseMap() {
        const map = L.map('map', {
          center: [11.75, -10.11],
          zoom: 13,
          minZoom: 5,
          maxZoom: 19,
          zoomControl: true});

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors'
        }).addTo(map);
        // Fond neutre gris
        //map.getContainer().style.background = '#f5f5f5';

        // Échelle simple
        L.control.scale({ position: 'bottomright', metric: true }).addTo(map);

        // Échelle graphique optionnelle
        if (L.control.graphicScale) {
            L.control.graphicScale({
            position: 'bottomright',
            fill: 'hollow',
            doubleLine: true
            }).addTo(map);
        }
        // Enregistrer la carte dans le store
        setMap(map);
        return map;
    }

