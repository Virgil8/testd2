// netlify/functions/updateConfig.js
const fs = require('fs');
const path = require('path');

const CONFIG_PATH = path.join(__dirname, '..', '..', 'data', 'config.json');

exports.handler = async function (event, context) {
  // Méthode POST attendue, body JSON { taux, capital_disponible }
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  try {
    const body = JSON.parse(event.body || '{}');

    const raw = fs.readFileSync(CONFIG_PATH, 'utf8');
    const config = JSON.parse(raw);

    if (typeof body.taux === 'number') config.taux = body.taux;
    if (typeof body.capital_disponible === 'number') config.capital_disponible = body.capital_disponible;

    // Optional: push into historique
    if (!config.historique) config.historique = [];
    config.historique.unshift({
      at: new Date().toISOString(),
      change: {
        taux: config.taux,
        capital_disponible: config.capital_disponible
      }
    });

    fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2), 'utf8');

    return { statusCode: 200, body: JSON.stringify({ ok: true, config }) };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
  }
};