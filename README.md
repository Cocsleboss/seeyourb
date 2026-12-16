# SeeU, version web (PWA)

SeeU dans le navigateur, à ajouter à l'écran d'accueil de son téléphone. Mêmes comptes, même base Supabase et mêmes
fonctionnalités que l'app Flutter (branche `flutter`), dans la limite de ce qu'un navigateur permet.

Next.js 15 · TypeScript · Tailwind · TanStack Query · Leaflet · Supabase. Les règles du code sont dans [`AGENTS.md`](AGENTS.md).

## Développer

```bash
npm install
cp .env.example .env.local   # puis remplir
npm run dev
```

Attention : le seul projet Supabase est celui de **production**.

| Commande | Rôle |
| --- | --- |
| `npm run typecheck`, `npm test`, `npm run build` | Vérifier |
| `npm run l10n` | Reprendre les textes de l'app Flutter (lus dans la branche `flutter`) |

Les textes se modifient dans l'app Flutter (`lib/l10n/app_*.arb`), puis `npm run l10n`. Ceux qui n'existent que sur le web
sont dans `lib/i18n/web/`.

## Mettre en ligne (Vercel)

1. **Variables d'environnement** du projet Vercel (toutes publiques, aucune clé secrète n'est utilisée) :

   | Variable | Valeur | |
   | --- | --- | --- |
   | `NEXT_PUBLIC_SUPABASE_URL` | comme `SUPABASE_URL` de l'app Flutter | obligatoire |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | comme `SUPABASE_PUBLISHABLE_KEY` de l'app Flutter | obligatoire |
   | `NEXT_PUBLIC_WEBSITE_URL` | site public, pour les liens partagés | facultatif |
   | `NEXT_PUBLIC_FIREBASE_*` | voir « Notifications » | facultatif |
   | `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | même clé que l'app | **obligatoire si** le captcha est activé dans Supabase |

   Supprimer les anciennes si elles existent encore : `SUPABASE_SERVICE_ROLE_KEY`, `VAPID_*`, `CRON_SECRET`, `BREVO_API_KEY`,
   `RESEND_API_KEY`, `EMAIL_FROM`. Elles ne servent plus.
2. **Supabase → Authentication → URL Configuration → Redirect URLs** : ajouter `https://<domaine>/auth/callback**`, sans retirer
   `seeu://auth-callback`. Sans cela, les liens reçus par email ne reviennent pas dans la version web.
3. Avec le captcha Turnstile, ajouter aussi le domaine aux *hostnames* du widget Cloudflare.

## Notifications

Elles passent par Firebase, comme celles de l'app : l'Edge Function `dispatch` les envoie aux téléphones et aux navigateurs, sans
modification. Sans cette configuration, la version web fonctionne, mais ne propose pas de notifications.

1. **Supabase → SQL Editor** : exécuter `supabase/migrations/20261216000020_web_devices.sql` (branche `flutter`).
2. **Firebase → Paramètres du projet → Général → Ajouter une application → Web** (même projet que l'app Android) : recopier `apiKey`,
   `projectId`, `messagingSenderId` et `appId` dans les variables `NEXT_PUBLIC_FIREBASE_*`.
3. **Cloud Messaging → Certificats Web Push → Générer une paire de clés** : la clé publique va dans `NEXT_PUBLIC_FIREBASE_VAPID_KEY`.
4. Redéployer.

Sur iPhone et iPad, les notifications demandent iOS 16.4 et l'app ajoutée à l'écran d'accueil.

## Différences avec l'app

- Pas de publicités AdMob / Meta (elles n'existent pas en page web) : seulement les partenaires.
- Import des contacts : sélecteur du téléphone quand le navigateur en a un, sinon fichier `.vcf`.
- Les liens partagés pointent vers le site public, comme ceux de l'app.
- iPhone : un lien reçu par email s'ouvre dans Safari, pas dans l'app de l'écran d'accueil. S'y connecter par mot de passe.
