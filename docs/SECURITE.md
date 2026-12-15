# Sécurité et conformité : ce qui est fait, ce qu'il reste à faire à la main

Audit du 12 décembre 2026 (app, Supabase, site). Le code est prêt ; les étapes ci-dessous demandent un accès
aux tableaux de bord (Supabase, Vercel, Play Console), donc sont à faire par toi ou par le propriétaire du
projet Supabase. **Respecte l'ordre de la partie 1.**

## Ce qui est déjà en place

| Risque | Protection |
| --- | --- |
| Lire / modifier les données d'un autre (changer un id) | RLS sur toutes les tables, testée (`supabase/tests`) |
| Se donner les droits admin / se débannir | Table `admins` fermée aux clients, trigger `profiles_guard_server_fields` |
| Ouvrir `/admin` | Session + `is_admin()` sur chaque page, action et RPC ; **double authentification obligatoire** (0019) |
| Clé secrète exposée | Seule la clé publique est dans l'app et le site ; `service_role` uniquement dans les Edge Functions |
| `.env` dans Git | Ignoré dans les deux dépôts, historique vérifié propre ; `key.properties` et `*.jks` ignorés aussi |
| Script dans un pseudo / un texte | Pseudo limité à `[a-z0-9_.]`, Flutter et React n'interprètent pas le HTML, emails échappés |
| Fichier piégé à la place d'une photo | L'app réencode tout en JPEG ; les buckets n'acceptent plus que `image/jpeg` (0018) |
| Mot de passe deviné | 8 caractères minimum dans l'app ; limites de débit de Supabase Auth |
| Clickjacking, injection de scripts tiers sur le site | CSP, `frame-ancestors 'none'`, HSTS, `Permissions-Policy` |
| Compte supprimé mais photo encore en ligne | `delete-account` vide maintenant aussi le bucket public `avatars` |
| Paiements, codes promo, IA | Sans objet (aucun achat ni IA dans l'app) |

## 1. Mise en production (dans cet ordre)

1. **Supabase → SQL Editor** : exécuter `supabase/migrations/20261212000018_storage_hardening.sql`.
2. **Supabase → Authentication → Multi-Factor** : vérifier que **TOTP** est activé (c'est le cas par défaut).
3. **SQL Editor** : exécuter `supabase/migrations/20261212000019_admin_mfa.sql`.
   À partir de là, `/admin` refuse l'accès tant que l'étape 4 n'est pas faite.
4. **Pousser SeeU_WebSite** (Vercel redéploie) puis se connecter sur `/admin` : un QR code s'affiche,
   le scanner avec Google Authenticator / 1Password / Bitwarden, entrer le code. Chaque admin le fait une fois.
   Téléphone perdu : `docs/SITE.md` du site, « Double authentification : téléphone perdu ».
   Annuler : réexécuter la fonction `is_admin()` de la migration 0012.
5. **Redéployer la fonction** `delete-account` (Supabase → Edge Functions, ou
   `supabase functions deploy delete-account`).

## 2. Réglages des tableaux de bord

**Supabase → Authentication**
- [ ] Providers → Email → *Minimum password length* : **8** (l'app l'exige déjà ; sans ce réglage l'API
      accepte encore 6). *Password requirements* : au moins « lettres et chiffres » si tu veux plus strict
      (ajuste alors `minPasswordLength` et le texte `passwordMin`).
- [ ] Providers → Email → *Secure password change* : activé.
- [ ] Rate Limits : garder les valeurs par défaut (ou les baisser), ne pas les augmenter.
- [ ] URL Configuration : seulement `seeu://auth-callback` et l'adresse du site, rien d'autre.
- [ ] Plan Pro uniquement : *Leaked password protection* (refuse les mots de passe connus des fuites).

**Supabase → Advisors**
- [ ] *Security Advisor* : corriger tout ce qui est rouge, m'envoyer la liste si besoin.
- [ ] Database → Backups : vérifier qu'il y en a (plan Pro : quotidiennes).
- [ ] Si GraphQL ne sert pas (l'app et le site n'en utilisent pas) : Database → Extensions → désactiver `pg_graphql`.

**Comptes** (le plus gros risque réel, c'est un compte piraté) : double authentification sur
GitHub, Vercel, Supabase (compte de ton ami aussi), Google Play Console, AdMob, Firebase, et la boîte mail
de contact.

**Vercel**
- [ ] `CONTACT_EMAIL` réglé (sinon les pages légales affichent `contact@example.com`).
- [ ] Aucune variable secrète préfixée `NEXT_PUBLIC_` (ce préfixe la rend publique).

## 3. Textes juridiques (site)

Rédigés et en ligne au prochain déploiement : `/confidentialite`, `/conditions`, `/mentions-legales`,
`/cookies`, `/supprimer-mon-compte`. Liens dans le pied de page du site, dans l'app (Réglages →
Informations légales) et sous le bouton d'inscription.

- [ ] Remplir `SeeU_WebSite/src/lib/legal.ts` : tout ce qui commence par « [À compléter » (nom, forme
      juridique, adresse, numéro d'entreprise, responsable de la publication, région Supabase).
      Pays par défaut : Belgique (APD, tribunaux de Bruxelles) ; change `country`, `law`, `courts`,
      `authority` si c'est la France (CNIL, droit français).
- [ ] Relire les 5 pages. Âge minimum : 15 ans (`minAge`).
- [ ] Les CGU promettent d'informer la personne concernée quand un contenu est supprimé ou un compte suspendu
      (exigence du DSA). Le bannissement affiche déjà sa raison dans l'app ; pour une photo supprimée,
      prévenir la personne par email en attendant une notification automatique.
- [ ] Pas de page de remboursement : rien n'est vendu dans l'app. Si les partenaires paient, prévoir des
      conditions partenaires à part (contrat ou devis).
- [ ] Pas de bandeau cookies : le site n'utilise que des cookies nécessaires. **Ajouter un outil d'analytics
      ou une pub sur le site rendrait le bandeau obligatoire.**

## 4. Google Play

- [ ] Clé de signature : `docs/RELEASE_SIGNING.md` (sinon le Store refuse l'APK).
- [ ] Contenu de l'app → Règles de confidentialité : `https://<site>/confidentialite`.
- [ ] Contenu de l'app → Suppression des données : `https://<site>/supprimer-mon-compte`.
- [ ] Sécurité des données : déclarer email, nom, photos, contacts (sur l'appareil, enregistrés si choisis),
      position approximative, identifiants d'appareil (notifications, publicité), activité dans l'app ;
      chiffrées en transit ; suppression possible. Doit correspondre à `/confidentialite`.
- [ ] AdMob → Confidentialité et messages : publier le message RGPD (l'app affiche déjà le formulaire de
      consentement et le bouton Réglages → Application → Choix publicitaires).
- [ ] Classification du contenu : l'app contient du contenu publié par les utilisateurs, avec signalement et
      blocage (déjà présents).

## 5. Captcha : prêt, à activer si des faux comptes apparaissent

Cloudflare Turnstile (gratuit, presque toujours invisible, géré nativement par Supabase). Le code est en place
dans l'app (`lib/features/auth/captcha.dart`) et sur `/admin/login`, mais **inactif tant que la clé est vide**.

Supabase l'exige partout d'un coup : inscription, connexion, lien magique, mot de passe oublié, et connexion à
l'admin. Une app installée sans la clé ne pourra plus se connecter (les sessions ouvertes continuent). D'où
l'ordre :

1. **Cloudflare** → Turnstile → *Add widget* : mode *Managed*, hostname = celui de `WEBSITE_URL`
   (`see-u-web-site.vercel.app`). Noter la *site key* (publique) et la *secret key*.
2. **App** : `TURNSTILE_SITE_KEY` dans `config/env.json`, build, publier. **Conseil : le faire dès la première
   version du Play Store**, même sans activer Supabase : le captcha pourra alors être activé d'un clic sans
   bloquer personne. (La vérification s'affiche dès que la clé est dans l'app.)
3. **Site** : `NEXT_PUBLIC_TURNSTILE_SITE_KEY` sur Vercel, redéployer, vérifier que le widget s'affiche sur
   `/admin/login`.
4. Attendre que la plupart des utilisateurs aient la nouvelle version.
5. **Supabase** → Authentication → Attack Protection → *Enable Captcha protection* → Turnstile, coller la
   *secret key* (jamais dans l'app ni le site).
6. Tester tout de suite : inscription, connexion, mot de passe oublié, `/admin`. En cas de problème,
   désactiver l'option dans Supabase suffit à revenir en arrière.

Clés de test Cloudflare (app seule, sans Supabase) : `1x00000000000000000000AA` réussit toujours,
`2x00000000000000000000AB` échoue toujours, `3x00000000000000000000FF` demande une interaction.

## 6. Pas encore fait (prochaines étapes conseillées)

- **Accessibilité** : libellés lecteur d'écran sur les boutons-icônes, avatars et photos de l'app (peu de
  `Semantics` aujourd'hui), `alt` des images partenaires sur le site, contraste des couleurs (4,5:1).
- **Analyse automatique des dépendances** (Dependabot) et des secrets (gitleaks) sur les deux dépôts GitHub.
- **Test avec 2 vrais comptes** sur la base de production (A essaie de lire / modifier les données de B)
  avant le lancement public.
