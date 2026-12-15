// Ads: placements, settings, and the tile that picks what to show.
//
// For each slot: a partner of ours (café, bar, party… created on the admin
// site) whose area covers the user, else a Google / Meta native ad (AdMob,
// Meta through mediation, see admob.dart), else nothing. The admins switch
// each source on/off and set the feed rhythm (ad_settings). See docs/ADS.md.
//
// Where the user is: the place of the rendezvous being created (form banner),
// else the phone's approximate position if location is already allowed (ads
// never ask for it), else the server uses the city of my profile.
import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:lucide_icons_flutter/lucide_icons.dart';

import '../core/i18n.dart';
import '../core/theme.dart';
import '../data/api.dart';
import '../data/providers.dart';
import '../maps/maps.dart';
import '../ui/kit.dart';
import 'ad_models.dart';
import 'admob.dart';
import 'partner_widgets.dart';

export 'ad_models.dart';

/// Where an ad may appear. Never in chats, invitations or settings.
enum AdPlacement {
  /// "Mes rendez-vous": one tile under the upcoming events.
  homeAgenda('agenda'),

  /// "Entre amis" feed: a tile every few events.
  friendsFeed('feed'),

  /// "Explorer" (public events): a tile every few events.
  exploreFeed('feed'),

  /// History list: one tile between months.
  history('history'),

  /// Public event page (not private ones): under the details.
  publicEvent('public_event'),

  /// My rendezvous' page (any visibility), around its place. Shares the
  /// "page d'un événement" placement with [publicEvent] on the admin site.
  rdvDetail('public_event'),

  /// New rendezvous form: a small banner under the place field.
  rdvForm('rdv_form'),

  /// Home, "Garder le contact": one tile between the people to see again.
  /// Google / Meta only.
  homeDue(null),

  /// Contacts list: a tile every few contacts ([CardsWithAds]). Google / Meta only.
  contacts(null);

  const AdPlacement(this.serverKey);

  /// `partner_ads.placements` value; null: never a partner there, network ads only.
  final String? serverKey;
}

/* ------------------------------ Settings ------------------------------ */

/// The admins' switches and feed rhythm, read once per session.
final adSettingsProvider = FutureProvider<AdSettings>((ref) async {
  if (ref.watch(adsDemoProvider)) return AdSettings.defaults;
  ref.watch(userIdProvider);
  return ref.watch(apiProvider).adSettings().catchError((_) => AdSettings.defaults);
});

/* ------------------------------ Partners ------------------------------ */

typedef PartnerQuery = ({String placement, double? lat, double? lng});

/// Rounds to ~1 km, like every position that leaves the phone (and keeps the cache small).
double? roundCoord(double? v) => v == null ? null : (v * 100).round() / 100;

/// Live partners covering the point (null: my home city) for a placement, in
/// weighted random order. Cached for the session.
final partnerAdsProvider = FutureProvider.family<List<PartnerAd>, PartnerQuery>((ref, q) async {
  if (ref.watch(adsDemoProvider)) return demoPartners;
  final settings = await ref.watch(adSettingsProvider.future);
  if (!settings.partners) return const [];
  ref.watch(userIdProvider);
  return ref
      .watch(apiProvider)
      // The most the server gives: the form then picks by time of day.
      .partnerAdsNear(lat: q.lat, lng: q.lng, placement: q.placement, limit: 30)
      .catchError((_) => const <PartnerAd>[]);
});

/// Counters sent to the server (daily totals, no user id). Impressions are
/// counted once per tile and per session.
class AdTracker {
  AdTracker(this._api);
  final Api _api;
  final _seen = <String>{};

  void impression(PartnerAd ad, String where) {
    if (_seen.add('${ad.id}|$where')) _send(ad, 'impression');
  }

  /// click | website | directions | rdv_created
  void track(PartnerAd ad, String kind) => _send(ad, kind);

  void trackId(String adId, String kind) {
    if (!adId.startsWith('demo-')) _api.trackAd(adId, kind).catchError((_) {});
  }

  void _send(PartnerAd ad, String kind) => trackId(ad.id, kind);
}

final adTrackerProvider = Provider<AdTracker>((ref) => AdTracker(ref.watch(apiProvider)));

/* ------------------------- Google / Meta (networks) ------------------------- */

abstract class AdsService {
  /// A native ad for the placement, framed and padded. While it loads, the
  /// widget takes no space; when there is none (no consent, no fill, no ad
  /// unit…) it shows [fallback]. [compact]: the small banner of the form.
  Widget nativeAd(BuildContext context, AdPlacement placement, {EdgeInsets padding = EdgeInsets.zero, bool compact = false, required Widget fallback});
}

/// No network ads (tests, desktop, iOS until it has an AdMob app): the fallback.
class NoAdsService implements AdsService {
  const NoAdsService();
  @override
  Widget nativeAd(BuildContext context, AdPlacement placement, {EdgeInsets padding = EdgeInsets.zero, bool compact = false, required Widget fallback}) =>
      fallback;
}

/// Fake native ads, to judge how they fit (Settings → Demo ads in debug builds,
/// or --dart-define=ADS_DEMO=true). They look like what AdMob's "small native
/// template" renders: visual, headline, body, advertiser, call to action.
class DemoAdsService implements AdsService {
  const DemoAdsService();

  static const _fr = [
    ('Cinéma Galeries', 'Avant-premières du mois', 'Une séance offerte pour deux places achetées en ligne.', LucideIcons.clapperboard, Color(0xFFEF4444)),
    ('Villo!', 'Vos sorties à vélo', 'Abonnement annuel à 39 €. Des stations partout en ville.', LucideIcons.bike, Color(0xFF10B981)),
  ];
  static const _en = [
    ('Galeries Cinema', 'This month\'s previews', 'One free ticket for two bought online.', LucideIcons.clapperboard, Color(0xFFEF4444)),
    ('Villo!', 'Get around by bike', 'Yearly pass for €39. Stations all over town.', LucideIcons.bike, Color(0xFF10B981)),
  ];

  @override
  Widget nativeAd(BuildContext context, AdPlacement placement, {EdgeInsets padding = EdgeInsets.zero, bool compact = false, required Widget fallback}) {
    final ads = currentLanguage == 'fr' ? _fr : _en;
    final (advertiser, headline, body, icon, color) = ads[placement.index % ads.length];
    final c = context.colors;
    Widget visual(double size) => Container(
          width: size,
          height: size,
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(size / 5),
            gradient: LinearGradient(colors: [color, color.withValues(alpha: 0.6)], begin: Alignment.topLeft, end: Alignment.bottomRight),
          ),
          child: Icon(icon, color: Colors.white, size: size * 0.45),
        );
    if (compact) {
      return Padding(
        padding: padding,
        child: AdBannerFrame(
          child: Row(children: [
            visual(44),
            const SizedBox(width: 10),
            Expanded(
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text(headline, maxLines: 1, overflow: TextOverflow.ellipsis, style: TextStyle(fontWeight: FontWeight.w700, fontSize: 14.5, color: c.text)),
                Text('$advertiser · ${tr.sponsored}', maxLines: 1, overflow: TextOverflow.ellipsis, style: TextStyle(color: c.textMuted, fontSize: 12.5)),
              ]),
            ),
            AppButton(tr.adCta, size: ButtonSize.sm, variant: ButtonVariant.secondary, onPressed: () {}),
          ]),
        ),
      );
    }
    return Padding(
      padding: padding,
      child: SponsoredFrame(
        child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
          Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
            visual(72),
            const SizedBox(width: 12),
            Expanded(
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text(headline, maxLines: 1, overflow: TextOverflow.ellipsis, style: TextStyle(fontWeight: FontWeight.w700, fontSize: 15.5, color: c.text)),
                const SizedBox(height: 2),
                Text(body, maxLines: 2, overflow: TextOverflow.ellipsis, style: TextStyle(color: c.textMuted, fontSize: 13.5, height: 1.3)),
              ]),
            ),
          ]),
          const SizedBox(height: 10),
          Row(children: [
            Expanded(child: Text(advertiser, style: TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: c.textSubtle))),
            AppButton(tr.adCta, size: ButtonSize.sm, variant: ButtonVariant.secondary, onPressed: () {}),
          ]),
        ]),
      ),
    );
  }
}

const _demoFromEnv = bool.fromEnvironment('ADS_DEMO');

/// Demo ads on/off (debug builds: Settings → Application): fake partners
/// (carousel included) and fake network ads, no server call.
final adsDemoProvider = NotifierProvider<AdsDemo, bool>(AdsDemo.new);

class AdsDemo extends Notifier<bool> {
  @override
  bool build() => _demoFromEnv;
  void set(bool v) => state = v;
}

/// Phones only (widget tests run on the desktop), and only where AdMob has an ad unit.
bool get _adMobAvailable => (Platform.isAndroid || Platform.isIOS) && AdMobIds.nativeUnit != null;

final adsServiceProvider = Provider<AdsService>((ref) {
  if (ref.watch(adsDemoProvider)) return const DemoAdsService();
  return _adMobAvailable ? const AdMobAdsService() : const NoAdsService();
});

/* -------------------------------- Tiles -------------------------------- */

/// The "Sponsorisé" card around an ad.
class SponsoredFrame extends StatelessWidget {
  const SponsoredFrame({super.key, required this.child, this.onTap});
  final Widget child;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    return AppCard(
      onTap: onTap,
      child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        Text(tr.sponsored, style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: c.textSubtle, letterSpacing: 0.3)),
        const SizedBox(height: 8),
        child,
      ]),
    );
  }
}

/// The thin bordered frame of the form banner (~64 px high).
class AdBannerFrame extends StatelessWidget {
  const AdBannerFrame({super.key, required this.child, this.onTap});
  final Widget child;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    final box = Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 8),
      decoration: BoxDecoration(color: c.card, borderRadius: BorderRadius.circular(14), border: Border.all(color: c.border)),
      child: child,
    );
    return onTap == null ? box : Pressable(onTap: onTap, scale: 0.99, child: box);
  }
}

/// One ad slot, never empty while ads are on: a partner around the user (or
/// around [lat]/[lng]), else a network ad, else our own "your place here"
/// tile. [slot]: position in a feed, so that neighbouring tiles show
/// different partners.
class AdTile extends ConsumerWidget {
  const AdTile(this.placement, {super.key, this.slot = 0, this.padding = const EdgeInsets.only(top: 14), this.lat, this.lng});
  final AdPlacement placement;
  final int slot;
  final EdgeInsets padding;

  /// Look around this point (a rendezvous' place) instead of the user.
  final double? lat;
  final double? lng;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final settings = ref.watch(adSettingsProvider).value;
    if (settings == null || !settings.adsEnabled) return const SizedBox.shrink();
    final demo = ref.watch(adsDemoProvider);
    final serverKey = placement.serverKey;
    if (serverKey == null) {
      // Our own tile at most once per list, and not while network ads are switched off.
      if (!settings.networks) return const SizedBox.shrink();
      final fallback = slot == 0 ? Padding(padding: padding, child: const HouseAdTile()) : const SizedBox.shrink();
      return ref.watch(adsServiceProvider).nativeAd(context, placement, padding: padding, fallback: fallback);
    }

    var partners = demo ? demoPartners : const <PartnerAd>[];
    if (!demo && settings.partners) {
      var (qLat, qLng) = (roundCoord(lat), roundCoord(lng));
      if (qLat == null || qLng == null) {
        final origin = ref.watch(quietPositionProvider);
        if (!origin.hasValue && !origin.hasError) return const SizedBox.shrink();
        (qLat, qLng) = (roundCoord(origin.value?.latitude), roundCoord(origin.value?.longitude));
      }
      final list = ref.watch(partnerAdsProvider((placement: serverKey, lat: qLat, lng: qLng)));
      // Waiting for partners: nothing yet, rather than a network ad replaced a second later.
      if (list.isLoading && !list.hasValue) return const SizedBox.shrink();
      partners = list.value ?? const [];
    }

    // Demo: partners on even slots, a fake network ad on odd ones (both designs to review).
    final partner = switch (partners.length) {
      0 => null,
      _ when demo && slot.isOdd => null,
      // A single partner isn't shown twice in a row in a feed.
      1 => slot.isEven ? partners.first : null,
      _ => partners[slot % partners.length],
    };
    if (partner != null) {
      return Padding(padding: padding, child: PartnerTile(ad: partner, where: '${placement.name}#$slot'));
    }
    final house = Padding(padding: padding, child: const HouseAdTile());
    if (!settings.networks) return house;
    return ref.watch(adsServiceProvider).nativeAd(context, placement, padding: padding, fallback: house);
  }
}

/// Inserts an ad tile after the [first] item, then every [every] items.
List<Widget> withAds(List<Widget> items, AdPlacement placement, {int first = 3, int every = 6}) {
  final out = <Widget>[];
  var slot = 0;
  for (var i = 0; i < items.length; i++) {
    out.add(items[i]);
    final n = i + 1;
    if (n == first || (n > first && (n - first) % every == 0)) {
      out.add(AdTile(placement, slot: slot++, key: ValueKey('ad-$placement-$n')));
    }
  }
  // Few items: the ad still shows, after the last one.
  if (items.isNotEmpty && items.length < first) out.add(AdTile(placement, key: ValueKey('ad-$placement-end')));
  return out;
}

/// Rows of people as cards, cut by an ad after the [first] row then every
/// [every] rows, [max] ads at most. The ad stands between two cards, never
/// inside one: it can't be taken for a contact, nor tapped by mistake with a
/// row's buttons (AdMob policy). One instance per list: it goes on counting
/// from one section to the next.
class CardsWithAds {
  CardsWithAds(this.placement, {this.first = 5, this.every = 10, this.max = 3, this.adKeys = const []});
  final AdPlacement placement;
  final int first;
  final int every;
  final int max;

  /// Global keys by slot: an ad keeps its content when the list is sorted
  /// differently (instead of asking the network for another one).
  final List<GlobalKey> adKeys;

  int _rows = 0;
  int _ads = 0;

  Widget _ad() {
    final slot = _ads++;
    return AdTile(placement, slot: slot, padding: const EdgeInsets.only(bottom: 12), key: slot < adKeys.length ? adKeys[slot] : ValueKey('ad-$placement-$slot'));
  }

  List<Widget> cards(List<Widget> rows) {
    final out = <Widget>[];
    var chunk = <Widget>[];
    void flush() {
      if (chunk.isEmpty) return;
      if (out.isNotEmpty && out.last is RowsCard) out.add(const SizedBox(height: 12));
      out.add(RowsCard(children: chunk));
      chunk = [];
    }

    for (final row in rows) {
      chunk.add(row);
      _rows++;
      if (_ads < max && _rows >= first && (_rows - first) % every == 0) {
        flush();
        out
          ..add(const SizedBox(height: 12))
          ..add(_ad());
      }
    }
    flush();
    return out;
  }

  /// Short list: its only ad, after the last row.
  List<Widget> end() => _rows > 0 && _ads == 0 ? [const SizedBox(height: 12), _ad()] : const [];
}

/* --------------------------------- Demo --------------------------------- */

/// Fake partners of the demo mode (no image: the category visual is shown).
List<PartnerAd> get demoPartners => currentLanguage == 'fr' ? _demoFr : _demoEn;

const _demoFr = [
  PartnerAd(
    id: 'demo-belga',
    title: 'Brunch du dimanche -20 %',
    description: 'Réservez une table pour 4 et profitez du brunch à prix doux, de 10 h à 15 h.',
    category: 'cafe',
    placeName: 'Café Belga',
    address: 'Place Eugène Flagey 18, 1050 Ixelles',
    city: 'Ixelles',
    country: 'Belgique',
    lat: 50.8275,
    lng: 4.3720,
    website: 'https://example.com/belga',
    instagram: 'cafebelga',
    phone: '+32 2 640 35 08',
    km: 1.2,
  ),
  PartnerAd(
    id: 'demo-escape',
    title: 'Le jeu d\'évasion entre amis',
    description: '60 minutes pour sortir. Équipes de 3 à 6, dès 19 € par personne.',
    category: 'activity',
    placeName: 'Escape Bruxelles',
    address: 'Rue du Marché aux Herbes 105, 1000 Bruxelles',
    city: 'Bruxelles',
    country: 'Belgique',
    lat: 50.8474,
    lng: 4.3549,
    website: 'https://example.com/escape',
    km: 2.4,
  ),
  PartnerAd(
    id: 'demo-fuse',
    title: 'Soirée électro du samedi',
    description: 'Entrée gratuite avant minuit sur présentation de l\'app.',
    category: 'party',
    placeName: 'Le Fuse',
    address: 'Rue Blaes 208, 1000 Bruxelles',
    city: 'Bruxelles',
    country: 'Belgique',
    lat: 50.8370,
    lng: 4.3460,
    km: 3.1,
  ),
];

const _demoEn = [
  PartnerAd(
    id: 'demo-belga',
    title: 'Sunday brunch -20%',
    description: 'Book a table for 4 and enjoy brunch at a sweet price, 10 am to 3 pm.',
    category: 'cafe',
    placeName: 'Café Belga',
    address: 'Place Eugène Flagey 18, 1050 Ixelles',
    city: 'Ixelles',
    country: 'Belgium',
    lat: 50.8275,
    lng: 4.3720,
    website: 'https://example.com/belga',
    instagram: 'cafebelga',
    phone: '+32 2 640 35 08',
    km: 1.2,
  ),
  PartnerAd(
    id: 'demo-escape',
    title: 'The escape game for friends',
    description: '60 minutes to get out. Teams of 3 to 6, from €19 each.',
    category: 'activity',
    placeName: 'Escape Brussels',
    address: 'Rue du Marché aux Herbes 105, 1000 Brussels',
    city: 'Brussels',
    country: 'Belgium',
    lat: 50.8474,
    lng: 4.3549,
    website: 'https://example.com/escape',
    km: 2.4,
  ),
  PartnerAd(
    id: 'demo-fuse',
    title: 'Saturday electro night',
    description: 'Free entry before midnight when you show the app.',
    category: 'party',
    placeName: 'Le Fuse',
    address: 'Rue Blaes 208, 1000 Brussels',
    city: 'Brussels',
    country: 'Belgium',
    lat: 50.8370,
    lng: 4.3460,
    km: 3.1,
  ),
];
