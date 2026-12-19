# Portail institutionnel IGT — RDC

Le portail public est servi par GitHub Pages. Il utilise le projet Supabase existant `igt-annuaire-numerique` pour les publications, les médias et la modération.

## Pages
- `index.html` : site public et fil d'actualités.
- `admin.html` : administration privée. Connexion avec un compte déjà autorisé par la fonction `public.is_super_admin()`.

## Ajouter la vidéo du bandeau 16:9
1. Ouvrir `assets/videos/`.
2. Ajouter la vidéo sous le nom exact `presentation-igt.mp4`.
3. Facultatif : ajouter une image d'attente sous `images/hero-poster.jpg`.
4. Utiliser de préférence une vidéo MP4/H.264 optimisée pour le web. Le lecteur s'adapte à la largeur de l'écran en 16:9.

## Administration
Ouvrir `/admin.html`, se connecter avec un compte existant reconnu comme super-administrateur, puis publier un article, une photo ou une vidéo. Les médias sont envoyés dans le bucket `igt-publications`.

## Commentaires publics
Les visiteurs peuvent envoyer un commentaire sans compte. Les commentaires restent en attente jusqu'à approbation dans l'administration. L'Edge Function `igt-public-comment` traite les soumissions publiques. La limitation anti-abus actuelle est basique et en mémoire ; avant une ouverture à grande échelle, ajouter un CAPTCHA/Turnstile et une limitation persistante.

## Sécurité et mise en production
- Ne jamais intégrer une clé `service_role` dans le dépôt ou dans le navigateur.
- La clé publique Supabase utilisée dans les pages est une clé anon ; les politiques RLS restent la frontière de sécurité.
- Seuls les super-administrateurs peuvent publier, supprimer ou modérer.
- Les textes, coordonnées, logos, documents et publications doivent être validés par la hiérarchie avant de présenter le portail comme site officiel.
- GitHub Pages doit être configuré sur la branche `main`, dossier `/ (root)`.

## Limites actuelles
Les rubriques documentaires et les démarches sont des espaces de présentation ; leurs formulaires administratifs et leur circuit de traitement ne sont pas encore raccordés. Les publications internes existantes ne sont pas automatiquement reprises dans ce fil public.
