# Ads: how they work

Code: `lib/ads/`. Backend: migration 0016 ([`API_SITE.md`](API_SITE.md) §3.4). Admin pages:
the website's `/admin/ads` (SeeU_WebSite repo).

## What is shown in a slot

1. **A partner** (café, bar, party… created by the admins on the website) whose area (point +
   radius, 20 km by default) covers the user, and that the admins placed there.
2. Else **a Google / Meta native ad** (AdMob, Meta Audience Network through AdMob mediation).
3. Else **our own tile** « Votre lieu ici ? » (`HouseAdTile` / `HouseAdBanner`), which opens the
   website's `/partenaires` page. A slot is never empty while ads are on (`ads_enabled`); it is
   empty only while its ad is loading.

The admins switch each source on/off and set the feed rhythm in `ad_settings`
(`get_ad_settings`, read once per session; everything on, 3 / 6 if it can't be read).

**Where the user is**, in this order: the rendezvous' place (form banner once a place is picked,
rendezvous page), the phone's approximate position (rounded to ~1 km), else the server uses the
profile's home city. The app asks for the location **when Home opens** (once per launch, never
over the first-launch intro: `HomeOnboarding`), and the new rendezvous form asks too if it still
has none. Every slot then uses it.

## Placements (`AdPlacement`)

| Placement | Where | Server value | Frequency |
| --- | --- | --- | --- |
| `homeAgenda` | Home → Mon agenda, after the first day | `agenda` | 1 tile |
| `friendsFeed`, `exploreFeed` | Home → Entre amis / Explorer | `feed` | after `feed_first` events, then every `feed_every` |
| `history` | History list, after the first month | `history` | 1 tile |
| `publicEvent` | Public event page, under the details | `public_event` | 1 tile |
| `rdvDetail` | My rendezvous' page (any visibility), before the photos, around its place | `public_event` (« Page d'un événement » on the site) | 1 tile |
| `rdvForm` | New rendezvous form, small banner under « Lieu » (not when editing): around me first, then around the place picked | `rdv_form` | 1 banner |
| `homeDue` | Home → Garder le contact, after the 3rd person (or the last one) | none: Google / Meta only | 1 tile |
| `contacts` | Contacts list, after the 5th person then every 10 (`CardsWithAds`); not while searching or filtering | none: Google / Meta only | 3 tiles at most |

In lists of people the ad stands between two cards, never inside one, so that it can't be taken for a
contact or tapped by mistake. Without a network ad, our own tile shows once per list at most; these
slots are empty when networks are switched off.

Never in: chats, invitations, settings.

In a feed, neighbouring tiles show different partners (`slot`); a single partner isn't shown
twice in a row (a network ad fills the other slots).

## Partners

- **Tile** (`PartnerTile`): « Sponsorisé », picture, title, 2 lines, « Lieu · Ville », « Voir ».
  A tap counts a `click` and opens the carousel on that partner.
- **Form banner** (`FormAdBanner`): picture, place, « Ville · Sponsorisé », chevron. A tap opens
  the carousel in **pick** mode: « Choisir ce lieu » fills the place, the map position and the
  link (if empty); `rdv_created` is counted when the rendezvous is saved. Typing another place
  undoes it.
- **Time of day** (form banner, `partnersFor`): once the user picks a time (or changes the proposed
  slots: the earliest counts), the banner only shows partners that suit it, best first:

  | Rendezvous at | First | Then | Never |
  | --- | --- | --- | --- |
  | 5:00–12:00 | café, activity | culture, others | bar, party |
  | 12:00–14:00 | restaurant, café | activity, culture, others | bar, party |
  | 14:00–18:00 | activity, culture, café | others | party |
  | 18:00–5:00 | bar, party | restaurant, then others | |

  No partner that fits: a network ad, else our own banner.
- **Carousel** (`/partners?start=<id>&pick=1&lat=&lng=`, `PartnersScreen`): city search
  (Photon, towns only), « Autour de moi » (asks for location here, since the user asked),
  category chips (only the categories that have partners in the area; none if there is just
  one), one sheet per partner (picture 16:9, category, title, description, address,
  map, « Créer un rdv ici » / « Choisir ce lieu », Itinéraire, Site web, Instagram, Appeler).
  « Créer un rdv ici » opens `/rdv/new` with `RdvPrefill` (place, position, link).
- **Counters** (`track_ad`, daily totals, no user id): `impression` once per tile and per
  session, `click`, `website`, `directions`, `rdv_created`.

The look matches the admin site's preview (`AdForm.tsx`, `.app-*` classes).

## Google / Meta (AdMob)

- Packages: `google_mobile_ads`, `app_tracking_transparency`, `gma_mediation_meta`.
- Ids (`lib/ads/admob.dart`, `AdMobIds`): debug builds always use Google's **test** units, and
  so does a release built with `--dart-define=ADMOB_TEST=true` (to check the integration on a
  phone before AdMob serves real ads).
  Release Android: the native unit `ca-app-pub-2677762049193782/5707578972`. Release iOS: none
  yet, so no network ads on iOS until the iOS app exists in AdMob.
- App ids: Android `AndroidManifest.xml` (`com.google.android.gms.ads.APPLICATION_ID`, the real
  one). iOS `Info.plist` `GADApplicationIdentifier` is **Google's test app id** for now: replace
  it with the real one when the iOS app is created in AdMob (and set `_iosNative`).
- **Consent**, the first time a network ad is needed in a launch (`adMobReadyProvider`): Google
  UMP (`requestConsentInfoUpdate` + `loadAndShowConsentFormIfRequired`), then the iOS ATT prompt,
  then `MobileAds.instance.initialize()`. Ads load only if `canRequestAds()`. The SDK applies the
  choice (personalized or not) itself. Settings → Application shows « Choix publicitaires » when
  Google requires it (EEA / UK) to change that choice.
- The UMP form only appears if a **GDPR message is published** in AdMob → Privacy & messaging.
- One `NativeAd` per tile, « small » template in the app's colours, loaded when the tile is
  built and freed with it. No consent, no fill or an error: our own tile instead. The reason is
  logged (`adb logcat | grep AdMob`).
- **Real ads need AdMob's approval of the app**: until the app is published on Google Play and
  linked in AdMob (Apps → App settings → Add store), AdMob serves few or no real ads (« no fill »,
  error code 3). New ad units can also take a few hours to serve.
- Meta: add Meta Audience Network as a mediation network in the AdMob console (the adapter
  package is already in the app).

## Demo mode

Settings → Application → Demo ads (debug builds), or
`flutter run --dart-define-from-file=config/env.json --dart-define=ADS_DEMO=true`: fake partners
(carousel included) on even slots, fake network ads on odd ones, no server call, nothing
counted. Screen tests: `test/screens_test.dart` (`*_ads*`, `partners*`).

## Stores

- Google Play: « Contains ads », and the Data safety form (advertising ID, approximate location).
- App Store: privacy labels (identifiers used for advertising if ATT is allowed, coarse location).
- Privacy policy (website `/confidentialite`): personalized ads and consent, approximate
  position used to choose partner ads.
