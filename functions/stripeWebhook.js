// netlify/functions/stripeWebhook.js
// Stub / template pour webhook Stripe.
// IMPORTANT : à activer seulement après création du secret Stripe,
// car il faut vérifier la signature du webhook.
// Ce fichier simule la décrémentation dans data/config.json.

const fs = require('fs');
const path = require('path');

const CONFIG_PATH = path.join(__dirname, '..', '..', 'data', 'config.json');

exports.handler = async function (event, context) {
  // Stripe enverra POST JSON. Ici on accepte un POST JSON simulé.
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  try {
    const payload = JSON.parse(event.body || '{}');
    // payload doit contenir: { montant_demande: number, frais: number, reference, email }
    // Dans Stripe réel, tu lirais event.type === 'checkout.session.completed' etc.
    const montant_demande = Number(payload.montant_demande || 0);

    if (!montant_demande) {
      return { statusCode: 400, body: JSON.stringify({ error: 'montant_demande manquant' }) };
    }

    // lire config
    const raw = fs.readFileSync(CONFIG_PATH, 'utf8');
    const config = JSON.parse(raw);

    config.capital_disponible = Math.max(0, Number(config.capital_disponible) - montant_demande);
    config.historique = config.historique || [];
    config.historique.unshift({
      at: new Date().toISOString(),
      type: 'paiement',
      montant_demande,
      meta: payload
    });

    fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2), 'utf8');

    // TODO: envoi du mandat par email (via SendGrid / Mailgun / Netlify )
    // Ici on simule juste le succès.
    return { statusCode: 200, body: JSON.stringify({ ok: true }) };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
  }
};