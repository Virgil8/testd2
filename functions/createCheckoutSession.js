// netlify/functions/createCheckoutSession.js
// NOTE: placeholder. Quand Stripe est prêt, remplacer par la création réelle de session Stripe Checkout.
exports.handler = async function (event, context) {
  // attend POST { montant_frais, montant_demande, email_client, description }
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  try {
    const body = JSON.parse(event.body || '{}');

    // Pour l'instant on renvoie une url factice qui redirect vers une page "success" locale
    const sessionUrl = '/thankyou.html?demo_session=1';

    return {
      statusCode: 200,
      body: JSON.stringify({ url: sessionUrl })
    };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
  }
};