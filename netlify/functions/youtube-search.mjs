export default async (req) => {
  const url = new URL(req.url);
  const q = (url.searchParams.get("q") || "").trim();

  if (!q) {
    return new Response(JSON.stringify({ items: [] }), {
      status: 200,
      headers: { "content-type": "application/json; charset=utf-8" }
    });
  }

  if (q.length > 150) {
    return new Response(JSON.stringify({ error: "Recherche trop longue." }), {
      status: 400,
      headers: { "content-type": "application/json; charset=utf-8" }
    });
  }

  const key = process.env.YOUTUBE_API_KEY;
  if (!key) {
    return new Response(JSON.stringify({
      error: "Clé YouTube manquante. Ajoute YOUTUBE_API_KEY dans les variables d'environnement Netlify."
    }), {
      status: 500,
      headers: { "content-type": "application/json; charset=utf-8" }
    });
  }

  const apiUrl = new URL("https://www.googleapis.com/youtube/v3/search");
  apiUrl.search = new URLSearchParams({
    part: "snippet",
    q,
    type: "video",
    videoEmbeddable: "true",
    maxResults: "20",
    safeSearch: "moderate",
    key
  }).toString();

  try {
    const response = await fetch(apiUrl);
    const data = await response.json();

    if (!response.ok) {
      const message = data?.error?.message || "Erreur de l'API YouTube.";
      return new Response(JSON.stringify({ error: message }), {
        status: response.status,
        headers: { "content-type": "application/json; charset=utf-8" }
      });
    }

    return new Response(JSON.stringify({
      items: data.items || [],
      nextPageToken: data.nextPageToken || null,
      pageInfo: data.pageInfo || null
    }), {
      status: 200,
      headers: {
        "content-type": "application/json; charset=utf-8",
        "cache-control": "public, max-age=60"
      }
    });
  } catch {
    return new Response(JSON.stringify({ error: "Impossible de contacter YouTube pour le moment." }), {
      status: 502,
      headers: { "content-type": "application/json; charset=utf-8" }
    });
  }
};
