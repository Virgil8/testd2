// netlify/functions/getConfig.js
const fs = require('fs');
const path = require('path');

const CONFIG_PATH = path.join(__dirname, '..', '..', 'data', 'config.json');

exports.handler = async function (event, context) {
  try {
    const raw = fs.readFileSync(CONFIG_PATH, 'utf8');
    const config = JSON.parse(raw);
    return {
      statusCode: 200,
      body: JSON.stringify(config),
      headers: { "Content-Type": "application/json" }
    };
  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Impossible de lire la config', details: err.message })
    };
  }
};