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
Les démarches publiques (plainte, inspection, formation, dénonciation, authentification) sont raccordées à la fonction `igt-service-request`. Les pièces jointes PDF/JPG/PNG/WebP sont limitées à 5 Mo et conservées dans le bucket privé `igt-service-attachments`. Les demandes apparaissent dans le tableau de bord administrateur, avec statut et ouverture sécurisée des pièces jointes. Le portail propose également des rubriques de rapports annuels, statistiques, notes circulaires, arrêtés et formulaires ; les fichiers officiels correspondants restent à téléverser après validation. Le Code du travail et le SMIG renvoient actuellement aux modules existants d'InspecteurBot-2.0, qui conservent leur contrôle d'accès. Les publications internes existantes ne sont pas automatiquement reprises dans le fil public.


## Bibliothèque Code du travail et simulateur SMIG intégrés

Le portail dispose maintenant de deux pages autonomes, sans redirection vers l'application InspecteurBot :

- `code-du-travail.html` : bibliothèque de consultation et recherche dans les 334 articles de la base reprise depuis `InspecteurBot-2.0`, avec filtres par domaine, lecture article par article et impression.
- `smig.html` : barème des classes professionnelles, recherche par fonction/classe et calculateur SMIG. Les données et le moteur de calcul ont été copiés dans les ressources locales du portail (`assets/js/smig-data.js` et `assets/js/smig-calc.js`).

La base d'articles est conservée dans `data/code-travail-articles.json`. Ces deux outils sont servis directement par le portail IGT et ne demandent pas l'ouverture ni la connexion à InspecteurBot. La base juridique source comporte un avertissement de vérification et de consolidation : les articles doivent être contrôlés sur les textes officiels authentifiés avant tout usage décisionnel.
