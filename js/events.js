// ============================
//  Initialisation des événements
// ============================

// import { resetMapView } from './app.js';
import { resetMapView } from './efface.js';


// Attendre que le DOM soit chargé
document.addEventListener('DOMContentLoaded', () => {
  // Bouton de réinitialisation de la carte
  document.getElementById('btntMapView')?.addEventListener('click', resetMapView);
});