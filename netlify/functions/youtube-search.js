exports.handler = async (event) => {
  const q = (event.queryStringParameters?.q || "").trim();
  const key = process.env.YOUTUBE_API_KEY;
  const headers = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "public, max-age=60" };

  if (!key) return { statusCode: 500, headers, body: JSON.stringify({ error: "Clé API absente : ajoute YOUTUBE_API_KEY dans les variables d'environnement Netlify." }) };
  if (!q) return { statusCode: 400, headers, body: JSON.stringify({ error: "Recherche vide." }) };

  try {
    const params = new URLSearchParams({ part: "snippet", type: "video", maxResults: "12", q, key });
    const response = await fetch("https://www.googleapis.com/youtube/v3/search?" + params);
    const data = await response.json();
    if (!response.ok) return { statusCode: response.status, headers, body: JSON.stringify({ error: data.error?.message || "Erreur YouTube Data API" }) };
    return { statusCode: 200, headers, body: JSON.stringify(data) };
  } catch {
    return { statusCode: 502, headers, body: JSON.stringify({ error: "Impossible de joindre YouTube." }) };
  }
};