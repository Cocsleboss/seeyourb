// Partner ads (cafés, bars, parties… created on the admin site) and the ad
// settings, as the RPCs of migration 0016 return them (docs/API_SITE.md §3.4).

/// Switches and feed rhythm set by the admins (`get_ad_settings`).
class AdSettings {
  const AdSettings({
    this.adsEnabled = true,
    this.partnersEnabled = true,
    this.networksEnabled = true,
    this.feedFirst = 3,
    this.feedEvery = 6,
  });

  /// Used when the settings can't be read: everything on, 3 / 6.
  static const defaults = AdSettings();

  factory AdSettings.fromJson(Map<String, dynamic> j) => AdSettings(
        adsEnabled: j['ads_enabled'] as bool? ?? true,
        partnersEnabled: j['partners_enabled'] as bool? ?? true,
        networksEnabled: j['networks_enabled'] as bool? ?? true,
        feedFirst: (j['feed_first'] as num?)?.toInt() ?? 3,
        feedEvery: (j['feed_every'] as num?)?.toInt() ?? 6,
      );

  final bool adsEnabled;
  final bool partnersEnabled;
  final bool networksEnabled;

  /// Feeds: an ad after the [feedFirst]th event, then every [feedEvery].
  final int feedFirst;
  final int feedEvery;

  bool get partners => adsEnabled && partnersEnabled;

  /// Google / Meta (AdMob) when no partner covers the user.
  bool get networks => adsEnabled && networksEnabled;
}

/// Categories, in the order of the filter chips (`other` has no chip).
const partnerCategories = ['cafe', 'bar', 'party', 'restaurant', 'activity', 'culture'];

/// Part of the day of a rendezvous, to suggest partners that make sense then.
enum DayMoment {
  morning,
  midday,
  afternoon,
  evening;

  /// Evening runs into the night (18:00 → 5:00).
  static DayMoment at(int hour) => switch (hour) {
        >= 5 && < 12 => morning,
        >= 12 && < 14 => midday,
        >= 14 && < 18 => afternoon,
        _ => evening,
      };

  /// What to suggest first, best first.
  List<Set<String>> get _wanted => switch (this) {
        morning => const [{'cafe', 'activity'}, {'culture'}],
        midday => const [{'restaurant', 'cafe'}, {'activity', 'culture'}],
        afternoon => const [{'activity', 'culture', 'cafe'}],
        evening => const [{'bar', 'party'}, {'restaurant'}],
      };

  /// Never suggested then (a bar for a 9:00 rendezvous).
  Set<String> get _unfit => switch (this) {
        morning || midday => const {'bar', 'party'},
        afternoon => const {'party'},
        evening => const {},
      };
}

/// [ads] that suit the [moment], the best fits first; the server's (weighted
/// random) order is kept among equals. null: no time chosen yet, all of them.
List<PartnerAd> partnersFor(List<PartnerAd> ads, DayMoment? moment) {
  if (moment == null) return ads;
  final wanted = moment._wanted;
  final fit = ads.where((a) => !moment._unfit.contains(a.category)).toList();
  return [
    for (final set in wanted) ...fit.where((a) => set.contains(a.category)),
    ...fit.where((a) => !wanted.any((set) => set.contains(a.category))),
  ];
}

class PartnerAd {
  const PartnerAd({
    required this.id,
    required this.title,
    this.description,
    this.category = 'other',
    this.imagePath,
    this.placeName,
    this.address,
    this.city,
    this.country,
    required this.lat,
    required this.lng,
    this.website,
    this.phone,
    this.instagram,
    this.km,
  });

  factory PartnerAd.fromJson(Map<String, dynamic> j) => PartnerAd(
        id: j['id'] as String,
        title: j['title'] as String,
        description: _text(j['description']),
        category: j['category'] as String? ?? 'other',
        imagePath: _text(j['image_path']),
        placeName: _text(j['place_name']),
        address: _text(j['address']),
        city: _text(j['city']),
        country: _text(j['country']),
        lat: (j['lat'] as num).toDouble(),
        lng: (j['lng'] as num).toDouble(),
        website: _text(j['website']),
        phone: _text(j['phone']),
        instagram: _text(j['instagram']),
        km: (j['km'] as num?)?.toDouble(),
      );

  static String? _text(Object? v) => v is String && v.trim().isNotEmpty ? v.trim() : null;

  final String id;
  final String title;
  final String? description;
  final String category;

  /// Object path in the public `partner-ads` bucket.
  final String? imagePath;
  final String? placeName;
  final String? address;
  final String? city;
  final String? country;
  final double lat;
  final double lng;
  final String? website;
  final String? phone;

  /// Without the leading @.
  final String? instagram;

  /// Distance from the position sent (null when none was sent).
  final double? km;

  /// Fake partners of the demo mode: never counted.
  bool get isDemo => id.startsWith('demo-');

  /// "Café Belga · Ixelles" (tiles).
  String get where => [placeName, city].whereType<String>().join(' · ');

  /// What goes into the rendezvous' place field: "Café Belga, Place Flagey 18, Ixelles".
  String get placeLabel {
    final name = placeName ?? title;
    final rest = address ?? city;
    return rest == null || rest.contains(name) ? (rest ?? name) : '$name, $rest';
  }
}
