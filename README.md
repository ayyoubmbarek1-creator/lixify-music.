# Lixify Music

## API YouTube

La recherche passe par la fonction Netlify `/.netlify/functions/youtube-search`.
La clé API reste côté serveur dans la variable d'environnement `YOUTUBE_API_KEY` et n'est jamais envoyée au navigateur.

## Installation

1. Dans Google Cloud Console, créez un projet.
2. Activez **YouTube Data API v3** dans APIs & Services > Library.
3. Créez une clé API dans APIs & Services > Credentials.
4. Dans Netlify, ouvrez Site configuration > Environment variables.
5. Ajoutez `YOUTUBE_API_KEY` avec la clé créée.
6. Redéployez le site.

La page `index.html` doit être placée à la racine du dépôt. Le lecteur utilise l'iframe officielle YouTube. Les publicités éventuelles et les restrictions de lecture restent gérées par YouTube.
