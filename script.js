// script.js — Simulateur Garantis

// --------------------------------------------------
// 1. Sélection des éléments du DOM
// --------------------------------------------------
const montantInput = document.getElementById('inputMontant');
const dureeInput   = document.getElementById('inputDuree');
const tauxInput    = document.getElementById('inputTaux');
const btnCalcule   = document.getElementById('btnCalcule');

const resMontantEl = document.getElementById('resMontant');
const resFraisEl   = document.getElementById('resFrais');
const resTotalEl   = document.getElementById('resTotal');

// zone d’erreur : compatibilité avec errMontant ou simuError
const errorZone = document.getElementById('simuError') || document.getElementById('errMontant');

// --------------------------------------------------
// 2. Configuration dynamique (vient de l’admin)
// --------------------------------------------------
let currentConfig = {
  tauxPourcent: 24,
  capitalDisponible: 10000
};

// codes secrets pour accéder à l’admin directement depuis le simulateur
const EASTER_CODES = [1982]; // tu peux en ajouter d’autres si tu veux

// --------------------------------------------------
// 3. Chargement de la configuration distante
// --------------------------------------------------
async function loadConfig() {
  try {
    const resp = await fetch('/.netlify/functions/getConfig');
    if (!resp.ok) throw new Error('bad response');
    const data = await resp.json();

    if (typeof data.tauxPourcent === 'number') {
      currentConfig.tauxPourcent = data.tauxPourcent;
    }
    if (typeof data.capitalDisponible === 'number') {
      currentConfig.capitalDisponible = data.capitalDisponible;
    }
  } catch (e) {
    console.warn('Impossible de charger la config distante, fallback local', e);
  }

  syncConfigToUI();
}

// --------------------------------------------------
// 4. Synchronisation UI / config
// --------------------------------------------------
function syncConfigToUI() {
  if (tauxInput) {
    tauxInput.value = currentConfig.tauxPourcent;
  }
  hideError();
  calculate();
}

// --------------------------------------------------
// 5. Calcul du simulateur
// --------------------------------------------------
function calculate() {
  if (!montantInput || !tauxInput) return;

  const montant = parseFloat(montantInput.value || '0');
  const taux    = parseFloat(tauxInput.value || '0');

  // --- Easter egg : accès admin ---
  if (EASTER_CODES.includes(montant)) {
    window.location.href = 'admin.html';
    return;
  }
  // --------------------------------

  // Validation du montant
  if (isNaN(montant) || montant < 50 || montant > 1000) {
    showError("Montant maximum 1 000 € (minimum 50 €). Merci d’ajuster.");
    setResults('-', '-', '-');
    return;
  }

  hideError();

  // Calculs
  const frais = montant * (taux / 100);
  const total = montant + frais;

  setResults(formatEuro(montant), formatEuro(frais), formatEuro(total));
}

// --------------------------------------------------
// 6. Fonctions utilitaires
// --------------------------------------------------
function setResults(montantStr, fraisStr, totalStr) {
  if (resMontantEl) resMontantEl.textContent = montantStr;
  if (resFraisEl)   resFraisEl.textContent   = fraisStr;
  if (resTotalEl)   resTotalEl.textContent   = totalStr;
}

function showError(msg) {
  if (!errorZone) return;
  errorZone.style.display = 'block';
  errorZone.textContent = msg;
}

function hideError() {
  if (!errorZone) return;
  errorZone.style.display = 'none';
  errorZone.textContent = '';
}

/**
 * Formate en euro en garantissant un seul "€".
 */
function formatEuro(n) {
  if (typeof n === 'string') {
    const stripped = n.replace(/\s*€+\s*$/u, '').trim();
    const asNumber = Number(stripped.replace(/\s/g, '').replace(',', '.'));
    if (!isNaN(asNumber)) n = asNumber;
    else return `${stripped} €`;
  }

  const numStr = new Intl.NumberFormat('fr-FR', {
    style: 'decimal',
    maximumFractionDigits: 0,
    minimumFractionDigits: 0
  }).format(n);

  return `${numStr} €`;
}

// --------------------------------------------------
// 7. Écouteurs d’événements
// --------------------------------------------------
if (btnCalcule) {
  btnCalcule.addEventListener('click', calculate);
}

if (montantInput) {
  // recalcul live + validation Enter
  montantInput.addEventListener('input', calculate);
  montantInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') calculate();
  });
}

if (tauxInput) tauxInput.addEventListener('input', calculate);
if (dureeInput) dureeInput.addEventListener('change', calculate);

// --------------------------------------------------
// 8. Fonction globale pour recharger la config
// --------------------------------------------------
window.refreshConfig = async function() {
  await loadConfig();
  calculate();
};

// --------------------------------------------------
// 9. Initialisation au chargement
// --------------------------------------------------
loadConfig();