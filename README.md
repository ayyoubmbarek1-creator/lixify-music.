# LIXBOOST

Panel web LIXBOOST connecté à l'API Zefame via une fonction Netlify sécurisée.

## Déploiement

Le dépôt est configuré pour Netlify avec :
- page du site : `index.html`
- fonction serveur : `netlify/functions/lixboost.js`
- configuration : `netlify.toml`

Si ce dépôt est déjà relié à Netlify, les commits déclenchent normalement un nouveau déploiement.

## Variables d'environnement Netlify

Dans **Site configuration → Environment variables**, ajoute ces deux variables :

1. `ZEFAME_API_KEY` : la clé API privée fournie par Zefame.
2. `LIXBOOST_PANEL_PASSWORD` : un mot de passe privé de ton choix pour ouvrir le panel.

Puis redéploie le site. Ne mets jamais ces valeurs dans `index.html`, GitHub ou un message public.

## Fonctions

La fonction `/.netlify/functions/lixboost` gère les actions `services`, `balance`, `add` et `status`. La clé Zefame reste côté serveur et les requêtes du navigateur doivent présenter le mot de passe du panel.

Le tableau de bord conserve localement sur l'appareil l'historique des commandes envoyées. Il ne s'agit pas d'un compte utilisateur multi-appareils.

Utilise les services dans le respect des conditions des plateformes concernées. Les services de faux engagement peuvent entraîner la suppression d'interactions ou des restrictions de compte.
