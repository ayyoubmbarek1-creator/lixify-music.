const API_URL = "https://zefame.com/api/v2";
const headers = { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" };

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, headers, body: JSON.stringify({ error: "Méthode non autorisée." }) };
  }

  const panelPassword = process.env.LIXBOOST_PANEL_PASSWORD;
  const apiKey = process.env.ZEFAME_API_KEY;
  if (!panelPassword || !apiKey) {
    return { statusCode: 503, headers, body: JSON.stringify({ error: "Configuration manquante : ajoute LIXBOOST_PANEL_PASSWORD et ZEFAME_API_KEY dans les variables Netlify." }) };
  }

  const auth = event.headers.authorization || event.headers.Authorization || "";
  const supplied = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  const suppliedBuffer = Buffer.from(supplied);
  const expectedBuffer = Buffer.from(panelPassword);
  if (suppliedBuffer.length !== expectedBuffer.length ||
      !require("crypto").timingSafeEqual(suppliedBuffer, expectedBuffer)) {
    return { statusCode: 401, headers, body: JSON.stringify({ error: "Mot de passe incorrect." }) };
  }

  let body;
  try { body = JSON.parse(event.body || "{}"); }
  catch { return { statusCode: 400, headers, body: JSON.stringify({ error: "Données JSON invalides." }) }; }

  const action = String(body.action || "");
  const params = { key: apiKey, action };

  if (action === "add") {
    const service = String(body.service || "");
    const link = String(body.link || "");
    const quantity = Number(body.quantity);
    if (!/^\d+$/.test(service) || !/^https?:\/\//i.test(link) ||
        !Number.isSafeInteger(quantity) || quantity < 1 || link.length > 2000) {
      return { statusCode: 400, headers, body: JSON.stringify({ error: "Service, lien ou quantité invalide." }) };
    }
    params.service = service;
    params.link = link;
    params.quantity = String(quantity);
    if (typeof body.comments === "string" && body.comments.trim()) params.comments = body.comments.slice(0, 5000);
    if (typeof body.username === "string" && body.username.trim()) params.username = body.username.trim().slice(0, 100);
  } else if (action === "status") {
    const order = String(body.order || "");
    if (!/^\d+$/.test(order)) return { statusCode: 400, headers, body: JSON.stringify({ error: "Identifiant de commande invalide." }) };
    params.order = order;
  } else if (!["services", "balance"].includes(action)) {
    return { statusCode: 400, headers, body: JSON.stringify({ error: "Action non prise en charge." }) };
  }

  try {
    const upstream = await fetch(API_URL, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded", "user-agent": "LIXBOOST/1.0" },
      body: new URLSearchParams(params).toString()
    });
    const raw = await upstream.text();
    let data;
    try { data = JSON.parse(raw); }
    catch { return { statusCode: 502, headers, body: JSON.stringify({ error: "Réponse fournisseur illisible." }) }; }

    if (!upstream.ok || data?.error) {
      return { statusCode: 502, headers, body: JSON.stringify({ error: data?.error || "Le fournisseur a refusé la requête." }) };
    }
    return { statusCode: 200, headers, body: JSON.stringify(data) };
  } catch {
    return { statusCode: 502, headers, body: JSON.stringify({ error: "Impossible de joindre le fournisseur." }) };
  }
};