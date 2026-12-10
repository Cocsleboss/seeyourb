# Pubs SeeU : état au 2026-12-10 et suite du travail

> Mise à jour en fin de journée : la migration 0016 est appliquée, le site et la base sont
> commités, et le côté app est fait (§3).

Document de passation pour reprendre le chantier des pubs dans une nouvelle session.
À lire avec [`ADS.md`](ADS.md) (emplacements existants, procédure AdMob) et
[`API_SITE.md`](API_SITE.md) §3.4 (backend des annonces partenaires).

## 1. Ce qu'on veut

- **Annonces partenaires** : cafés, bars, soirées, restos… Les admins les créent sur le site admin
  avec une image, une description, une adresse, un site web, Instagram et un téléphone.
  - Elles sont **cliquables** : on ouvre un écran « Partenaires » sous forme de **carrousel**
    (on swipe entre les partenaires du coin), avec une **barre de recherche de ville** en haut.
  - Chaque fiche a un bouton **« Créer un rdv ici »**, qui ouvre le formulaire de rdv avec le lieu
    pré-rempli.
- **Ciblage** : un point (lat/lng) et un **rayon en km**, 20 km par défaut, réglable par l'admin.
  Pour savoir où est l'utilisateur, l'app essaie dans l'ordre :
  1. le lieu du rdv en cours de création (sur le formulaire uniquement) ;
  2. la position de l'appareil, arrondie à environ 1 km ;
  3. la ville du profil (`home_lat` / `home_lng`, repli fait côté serveur).
- **Repli** : si aucun partenaire ne couvre la position, l'app montre une pub **Google / Meta**
  (AdMob, avec Meta par médiation). Si les réseaux sont coupés, l'emplacement reste vide.
- **Emplacements** :
  - les pastilles au milieu des rdv dans le fil (Entre amis / Explorer) ;
  - l'agenda de l'accueil ;
  - l'historique ;
  - la page d'un événement public ;
  - **une petite bannière sous le champ « Lieu » du formulaire de création de rdv**. C'est une
    décision de l'utilisateur, contraire à l'ancienne règle « jamais dans les formulaires » de
    `ADS.md`.

## 2. Ce qui est fait

### Base de données : repo app, **non commité**
- [`supabase/migrations/20261210000016_partner_ads.sql`](../supabase/migrations/20261210000016_partner_ads.sql) :
  - tables `partner_ads`, `ad_stats_daily` (compteurs par jour, sans user id) et `ad_settings`
    (une seule ligne) ;
  - bucket public `partner-ads`, en écriture pour les admins seulement ;
  - RPC pour l'app : `get_ad_settings`, `partner_ads_near`, `partner_ads_search`, `get_partner_ad`,
    `track_ad` ;
  - RPC pour l'admin : `admin_list_ads`, `admin_get_ad`, `admin_save_ad`, `admin_set_ad_active`,
    `admin_delete_ad`, `admin_ad_stats`, `admin_update_ad_settings`, toutes journalisées dans
    `admin_actions`.
- Test SQL : [`supabase/tests/94_partner_ads.sql`](../supabase/tests/94_partner_ads.sql). Il passe,
  avec toutes les migrations depuis 0001. La commande est dans
  [`supabase/tests/README.md`](../supabase/tests/README.md).
- Doc : `API_SITE.md` §3.4 et `DATABASE.md` (tables `partner_ads`, `ad_stats_daily`,
  `ad_settings`).
- **L'utilisateur a accès à Supabase depuis le 2026-12-10.** Il applique les migrations lui-même,
  dans le SQL Editor. **Vérifier avec lui que la 0016 est appliquée** :
  ```sql
  select to_regproc('public.get_ad_settings') is not null;
  ```

### Site admin : repo `~/Documents/GitHub/SeeU_WebSite`, **non commité**
Le type-check et `next build` passent. Le rendu a été vérifié par capture d'écran. **Pas encore
testé contre la vraie base** (migration et connexion admin nécessaires).

- Nouveaux fichiers :
  - `src/lib/ads.ts` : types et libellés ;
  - `src/app/admin/ads-actions.ts` : server actions `saveAd`, `setAdActive`, `deleteAd`,
    `duplicateAd`, `updateAdSettings`. L'upload d'image passe par la session admin, sans clé
    service_role ;
  - `src/components/admin/AdForm.tsx` : le formulaire, avec recherche d'adresse Photon,
    redimensionnement de l'image en WebP/JPEG (1600 px max) et aperçu des 3 formats de l'app ;
  - `src/components/admin/PlaceMap.tsx` : carte Leaflet/OSM, épingle déplaçable, cercle du rayon ;
  - les pages `src/app/admin/(panel)/ads/` : `page.tsx` (liste), `new/`, `[id]/` (stats, pause,
    dupliquer, supprimer) et `settings/`.
- Fichiers modifiés :
  - `AdminNav.tsx` : entrée « Partenaires » ;
  - `lib/admin.ts` : libellés du journal et messages d'erreur ;
  - `admin.css` : styles des annonces et de l'aperçu ;
  - `next.config.ts` : `serverActions.bodySizeLimit: '3mb'` ;
  - `package.json` : `leaflet` 1.9.4 et `@types/leaflet` ;
  - `docs/SITE.md`.
- **L'aperçu dans `AdForm.tsx` (classes `app-*` de `admin.css`) fixe le design que l'app doit
  reproduire** :
  - **pastille** : libellé « Sponsorisé », vignette de 72 px, titre, 2 lignes de description,
    « Lieu · Ville » et un bouton « Voir » ;
  - **bannière** (environ 64 px de haut) : vignette de 44 px, nom du lieu, « Ville · Sponsorisé »
    et un chevron ;
  - **fiche du carrousel** : image 16:9, puce de catégorie, titre, description, adresse, boutons
    « Créer un rdv ici », « Itinéraire » et « Site web », points de pagination.

### AdMob : créé par l'utilisateur
- App ID Android : `ca-app-pub-2677762049193782~3409939880`.
- Bloc natif avancé : `ca-app-pub-2677762049193782/5707578972`. Un seul bloc pour l'instant, à
  utiliser pour tous les emplacements.
- **Pas encore d'app iOS dans AdMob.** En debug, utiliser les identifiants de test de Google.

### Déjà en place dans l'app avant ce chantier
- [`lib/ads/ads.dart`](../lib/ads/ads.dart) contient :
  - `AdPlacement` (`homeAgenda`, `friendsFeed`, `exploreFeed`, `history`, `publicEvent`) ;
  - `AdsService.nativeAd()` ;
  - `NoAdsService` (actif aujourd'hui) et `DemoAdsService` ;
  - `adsServiceProvider` ;
  - `AdTile` (cadre « Sponsorisé », invisible quand il n'y a pas de pub) ;
  - `withAds(items, placement, first: 3, every: 6)`.
- Emplacements déjà branchés :
  - `home_screen.dart` (≈ l. 777 et 800) ;
  - `feed_section.dart:142` ;
  - `history_screen.dart:144` ;
  - `event_preview_screen.dart:189`.
- Outils de localisation déjà disponibles dans [`lib/maps/maps.dart`](../lib/maps/maps.dart) :
  - `searchBiasProvider` : position GPS arrondie à 0,01° ;
  - `PlaceSearch.search(query, lang:, near:, cities: true)` : Photon, avec un mode villes ;
  - `PlaceMapCard` et `openInMaps(lat, lng, label)`.
- Le formulaire de rdv : [`lib/features/rdv/rdv_form_screen.dart`](../lib/features/rdv/rdv_form_screen.dart).
  `RdvFormScreen({editId, preselectContactId, initialVisibility})` ; l'état du lieu est dans
  `_location`, `_lat` / `_lng` et `_link`. La route `/rdv/new` est dans `lib/core/router.dart`
  (≈ l. 115).

## 3. Côté app : fait le 2026-12-10 (non commité)

Voir [`ADS.md`](ADS.md) pour le fonctionnement détaillé.

- `lib/ads/ad_models.dart` : `AdSettings`, `PartnerAd`. `lib/data/api.dart` : les 5 RPC de l'app
  et l'URL des images.
- `lib/ads/ads.dart` : `adSettingsProvider`, `partnerAdsProvider` (cache de session),
  `AdTracker` (impression une fois par tuile et par session), `AdTile` mixte (partenaire →
  AdMob → rien), `withAds` avec `slot` et le rythme `feed_first` / `feed_every`, mode démo avec
  faux partenaires.
- `lib/ads/partner_widgets.dart` : pastille, bannière du formulaire, `FormAdBanner`.
- `lib/ads/partners_screen.dart` : le carrousel, route `/partners` dans `router.dart`.
- `lib/ads/admob.dart` : UMP → ATT → init, `NativeAd` « small » par tuile, ligne « Choix
  publicitaires » dans les Réglages.
- Formulaire : `RdvPrefill` (passé en `extra` sur `/rdv/new`), bannière sous « Lieu » en
  création, `rdv_created` compté à l'enregistrement.
- `lib/maps/maps.dart` : `devicePositionProvider` (demande la permission) et
  `quietPositionProvider` (ne la demande jamais, utilisé par les pubs).
- Natif : App ID Android dans le manifeste ; iOS : App ID **de test** Google, SKAdNetwork,
  `NSUserTrackingUsageDescription`, texte de localisation mis à jour (FR / EN).
- Traductions dans `tool/i18n/strings/53_ads.txt`, tests d'écran `*_ads*` et `partners*`.
- `flutter analyze` sans erreur, `flutter test` passe. **Pas de build Android / iOS** (licences
  Android SDK non acceptées sur la machine) : la config native n'a pas été essayée.

### Ajouts du soir (2026-12-10)
- Un emplacement n'est jamais vide : partenaire → AdMob → tuile maison « Votre lieu ici ? »
  (page `/partenaires` du site, créée).
- Pub sur la page d'un rdv (`AdPlacement.rdvDetail`, autour du lieu du rdv), qui partage
  l'emplacement serveur `public_event`, renommé « Page d'un événement » sur le site.
- La bannière du formulaire demande la position avant toute saisie, puis cible le lieu choisi.
- `--dart-define=ADMOB_TEST=true` : pubs de test Google dans une build release.
- Crash au lancement corrigé : règle R8 pour Room dans `android/app/proguard-rules.pro`.

## 3bis. Ce qui reste à faire

- [ ] Essayer sur un vrai téléphone : `flutter run --dart-define-from-file=config/env.json`
  (pubs de test Google en debug), avec une annonce partenaire créée sur le site.
- [ ] AdMob → Confidentialité et messages : publier un message RGPD (sinon le formulaire de
  consentement ne s'affiche pas en Europe).
- [ ] AdMob : ajouter Meta Audience Network en médiation.
- [ ] iOS : créer l'app dans AdMob, puis remplacer `GADApplicationIdentifier` (Info.plist) et
  `_iosNative` (`admob.dart`).
- [ ] Site : mise à jour de `/confidentialite` (pubs personnalisées, consentement, position
  approximative pour choisir les annonces) ; tuile « Partenaires actifs » (facultatif).
- [ ] Stores : « Contient des pubs » et formulaire Data safety sur Google Play, étiquettes de
  confidentialité sur l'App Store.
- [ ] Facultatif : un lien « Lieux partenaires » ailleurs dans l'app (Explorer est masqué pour
  l'instant, `Features.publicEvents`).

## 4. Comment travailler

- **Commits** : au nom de l'utilisateur uniquement, sans ligne `Co-Authored-By` ni mention de
  Claude, un commit par sujet. Commiter seulement quand l'utilisateur le demande. Repo app sur la
  branche `flutter`.
  - Commits proposés côté app : « Partner ads: database (migration 0016), tests, docs », puis ce
    document.
  - Côté site : « Admin: partner ads (list, form with map and image, stats, settings) ».
- **Flutter** : `export PATH="$HOME/development/flutter/bin:$PATH"`, puis
  `flutter run --dart-define-from-file=config/env.json`, avec `--dart-define=ADS_DEMO=true` pour
  les fausses pubs.
- **Tests SQL** : Node n'est pas installé.
  - Télécharger `node-v22.x-darwin-arm64.tar.gz` (nodejs.org) dans le scratchpad, puis
    `npm i embedded-postgres pg`.
  - Créer les fausses extensions `pg_net` / `pg_cron` (voir `supabase/tests/README.md`).
  - Lancer `run.mjs` avec la liste de fichiers du README.
  - Les seules lignes `NO ERROR` attendues sont celles de `20_events_social` → `c_posts`.
- **Site** : Next.js 16. Lire `node_modules/next/dist/docs/` avant de coder (voir `AGENTS.md`).
  Commandes : `npm run typecheck`, `npm run build`.
- **Supabase** : c'est la seule base, et elle est en production. Claude n'y a pas accès et
  n'applique jamais rien : c'est l'utilisateur qui colle les migrations dans le SQL Editor.
