# Modèle de réinitialisation du mot de passe — Portail IGT

## Paramètres recommandés dans Supabase Auth

- Nom d'expéditeur : **InspecteurBot IGT**
- Sujet : **Portail IGT — Réinitialisez votre mot de passe**
- Modèle : contenu du fichier `password-recovery.html`
- Lien de redirection autorisé : `https://limengosocrate-del.github.io/igt-portail/`

## Activation

Dans Supabase Dashboard, ouvrir le projet `icymfsvbuandgvrhwmaw`, puis :

1. Authentication → Email Templates → Reset Password.
2. Remplacer le contenu HTML par celui de `email-templates/password-recovery.html`.
3. Enregistrer.
4. Dans Authentication → URL Configuration, vérifier que `https://limengosocrate-del.github.io/igt-portail/` figure dans les Redirect URLs autorisées.
5. Dans Authentication → SMTP Settings, configurer un expéditeur et un serveur SMTP vérifiés si l'envoi institutionnel doit utiliser une adresse Gmail ou un domaine propre.

Le modèle utilise la variable Supabase officielle `{{ .ConfirmationURL }}`. Le dépôt du fichier dans GitHub ne modifie pas à lui seul les paramètres d'envoi Auth du projet : l'activation du modèle et du nom d'expéditeur doit être faite dans le tableau de bord Supabase.
