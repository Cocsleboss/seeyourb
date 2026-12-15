// How partner ads look in the app. The admin site's preview (AdForm.tsx,
// .app-* classes) shows the same three formats: the feed tile, the banner
// under the form's place field, and the carousel sheet (partners_screen.dart).
import 'package:cached_network_image/cached_network_image.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:lucide_icons_flutter/lucide_icons.dart';
import 'package:url_launcher/url_launcher.dart';

import '../core/config.dart';
import '../core/i18n.dart';
import '../core/theme.dart';
import '../data/providers.dart';
import '../maps/maps.dart';
import '../ui/kit.dart';
import 'ads.dart';

String partnerCategoryLabel(String category) => switch (category) {
      'cafe' => tr.adCatCafe,
      'bar' => tr.adCatBar,
      'party' => tr.adCatParty,
      'restaurant' => tr.adCatRestaurant,
      'activity' => tr.adCatActivity,
      'culture' => tr.adCatCulture,
      _ => tr.adCatOther,
    };

IconData partnerCategoryIcon(String category) => switch (category) {
      'cafe' => LucideIcons.coffee,
      'bar' => LucideIcons.beer,
      'party' => LucideIcons.music,
      'restaurant' => LucideIcons.utensils,
      'activity' => LucideIcons.dices,
      'culture' => LucideIcons.landmark,
      _ => LucideIcons.store,
    };

/// The partner's picture (public bucket), or a gradient with the category icon.
class PartnerImage extends ConsumerWidget {
  const PartnerImage({super.key, required this.ad, this.width, this.height, this.radius = 14});
  final PartnerAd ad;
  final double? width;
  final double? height;
  final double radius;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final c = context.colors;
    final size = [width, height].whereType<double>().fold<double>(120, (a, b) => b < a ? b : a);
    final fallback = DecoratedBox(
      decoration: BoxDecoration(
        gradient: LinearGradient(
          colors: [Palette.brand500, c.tone(Tone.violet).solid],
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
        ),
      ),
      child: Center(child: Icon(partnerCategoryIcon(ad.category), color: Colors.white, size: (size * 0.4).clamp(16, 56))),
    );
    final path = ad.imagePath;
    return ClipRRect(
      borderRadius: BorderRadius.circular(radius),
      child: SizedBox(
        width: width,
        height: height,
        child: path == null
            ? fallback
            : CachedNetworkImage(
                imageUrl: ref.watch(apiProvider).partnerAdImageUrl(path),
                fit: BoxFit.cover,
                fadeInDuration: const Duration(milliseconds: 150),
                placeholder: (_, _) => ColoredBox(color: c.secondaryFill),
                errorWidget: (_, _, _) => fallback,
              ),
      ),
    );
  }
}

/// Counts one impression when first shown (once per session and slot).
mixin _CountsImpression<T extends ConsumerStatefulWidget> on ConsumerState<T> {
  PartnerAd get shownAd;
  String get shownWhere;

  @override
  void initState() {
    super.initState();
    ref.read(adTrackerProvider).impression(shownAd, shownWhere);
  }
}

/// Opens the "Partenaires" carousel on [ad] (a tap on a tile counts a click).
void openPartner(BuildContext context, WidgetRef ref, PartnerAd ad) {
  ref.read(adTrackerProvider).track(ad, 'click');
  context.push('/partners?start=${Uri.encodeQueryComponent(ad.id)}');
}

/// Feed / agenda / history / event page tile: picture, title, 2 lines, "Place · City", "Voir".
class PartnerTile extends ConsumerStatefulWidget {
  const PartnerTile({super.key, required this.ad, required this.where});
  final PartnerAd ad;

  /// Placement and slot, for the impression counter.
  final String where;

  @override
  ConsumerState<PartnerTile> createState() => _PartnerTileState();
}

class _PartnerTileState extends ConsumerState<PartnerTile> with _CountsImpression {
  @override
  PartnerAd get shownAd => widget.ad;
  @override
  String get shownWhere => widget.where;

  @override
  void didUpdateWidget(PartnerTile old) {
    super.didUpdateWidget(old);
    if (old.ad.id != widget.ad.id) ref.read(adTrackerProvider).impression(widget.ad, widget.where);
  }

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    final ad = widget.ad;
    void open() => openPartner(context, ref, ad);
    return SponsoredFrame(
      onTap: open,
      child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
          PartnerImage(ad: ad, width: 72, height: 72),
          const SizedBox(width: 12),
          Expanded(
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text(ad.title, maxLines: 1, overflow: TextOverflow.ellipsis, style: TextStyle(fontWeight: FontWeight.w700, fontSize: 15.5, color: c.text)),
              if (ad.description != null) ...[
                const SizedBox(height: 2),
                Text(ad.description!, maxLines: 2, overflow: TextOverflow.ellipsis, style: TextStyle(color: c.textMuted, fontSize: 13.5, height: 1.3)),
              ],
            ]),
          ),
        ]),
        const SizedBox(height: 10),
        Row(children: [
          Expanded(
            child: Text(ad.where.isEmpty ? partnerCategoryLabel(ad.category) : ad.where,
                maxLines: 1, overflow: TextOverflow.ellipsis, style: TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: c.textSubtle)),
          ),
          const SizedBox(width: 8),
          AppButton(tr.adSee, size: ButtonSize.sm, variant: ButtonVariant.secondary, onPressed: open),
        ]),
      ]),
    );
  }
}

/// Small banner under the form's place field: thumbnail, place, "City · Sponsorisé", chevron.
class PartnerBanner extends ConsumerStatefulWidget {
  const PartnerBanner({super.key, required this.ad, required this.onTap});
  final PartnerAd ad;
  final VoidCallback onTap;

  @override
  ConsumerState<PartnerBanner> createState() => _PartnerBannerState();
}

class _PartnerBannerState extends ConsumerState<PartnerBanner> with _CountsImpression {
  @override
  PartnerAd get shownAd => widget.ad;
  @override
  String get shownWhere => 'rdvForm';

  @override
  void didUpdateWidget(PartnerBanner old) {
    super.didUpdateWidget(old);
    if (old.ad.id != widget.ad.id) ref.read(adTrackerProvider).impression(widget.ad, shownWhere);
  }

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    final ad = widget.ad;
    final city = ad.city ?? partnerCategoryLabel(ad.category);
    return Semantics(
      button: true,
      child: AdBannerFrame(
        onTap: widget.onTap,
        child: Row(children: [
          PartnerImage(ad: ad, width: 44, height: 44, radius: 10),
          const SizedBox(width: 10),
          Expanded(
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text(ad.placeName ?? ad.title,
                  maxLines: 1, overflow: TextOverflow.ellipsis, style: TextStyle(fontWeight: FontWeight.w700, fontSize: 14.5, color: c.text)),
              const SizedBox(height: 1),
              Text('$city · ${tr.sponsored}', maxLines: 1, overflow: TextOverflow.ellipsis, style: TextStyle(color: c.textMuted, fontSize: 12.5)),
            ]),
          ),
          Icon(LucideIcons.chevronRight, color: c.textSubtle, size: 20),
        ]),
      ),
    );
  }
}

/* ------------------------- Our own ad (last resort) ------------------------- */

/// "Votre lieu ici ?": shown where neither a partner nor a network has an ad,
/// so that a slot is never empty. Opens the website's partner page.
void _openPartnerPage() =>
    launchUrl(Uri.parse('${Config.websiteUrl}/partenaires'), mode: LaunchMode.externalApplication).catchError((_) => false);

Widget _houseVisual(BuildContext context, double size) => Container(
      width: size,
      height: size,
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(size / 5),
        gradient: LinearGradient(
          colors: [Palette.brand500, context.colors.tone(Tone.violet).solid],
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
        ),
      ),
      child: Icon(LucideIcons.store, color: Colors.white, size: size * 0.45),
    );

class HouseAdTile extends StatelessWidget {
  const HouseAdTile({super.key});

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    return SponsoredFrame(
      onTap: _openPartnerPage,
      child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
          _houseVisual(context, 72),
          const SizedBox(width: 12),
          Expanded(
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text(tr.houseAdTitle, maxLines: 1, overflow: TextOverflow.ellipsis, style: TextStyle(fontWeight: FontWeight.w700, fontSize: 15.5, color: c.text)),
              const SizedBox(height: 2),
              Text(tr.houseAdBody, maxLines: 2, overflow: TextOverflow.ellipsis, style: TextStyle(color: c.textMuted, fontSize: 13.5, height: 1.3)),
            ]),
          ),
        ]),
        const SizedBox(height: 10),
        Row(children: [
          Expanded(child: Text('SeeU', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: c.textSubtle))),
          AppButton(tr.adCta, size: ButtonSize.sm, variant: ButtonVariant.secondary, onPressed: _openPartnerPage),
        ]),
      ]),
    );
  }
}

class HouseAdBanner extends StatelessWidget {
  const HouseAdBanner({super.key});

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    return AdBannerFrame(
      onTap: _openPartnerPage,
      child: Row(children: [
        _houseVisual(context, 44),
        const SizedBox(width: 10),
        Expanded(
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text(tr.houseAdTitle, maxLines: 1, overflow: TextOverflow.ellipsis, style: TextStyle(fontWeight: FontWeight.w700, fontSize: 14.5, color: c.text)),
            const SizedBox(height: 1),
            Text(tr.houseAdShort, maxLines: 1, overflow: TextOverflow.ellipsis, style: TextStyle(color: c.textMuted, fontSize: 12.5)),
          ]),
        ),
        Icon(LucideIcons.chevronRight, color: c.textSubtle, size: 20),
      ]),
    );
  }
}

/// The new rendezvous form's ad, under the place field, never empty while
/// ads are on: a partner around the chosen place, else around me (the form
/// asks for the location once), else a small network ad, else our own banner.
/// Once a time is chosen ([moment]), only partners that suit it: a café or an
/// activity in the morning, a bar or a party in the evening.
/// A tap on a partner opens the carousel in "pick" mode; [onPick] gets the choice.
class FormAdBanner extends ConsumerStatefulWidget {
  const FormAdBanner({super.key, this.lat, this.lng, this.moment, required this.onPick});
  final double? lat;
  final double? lng;

  /// null until the user picks a time.
  final DayMoment? moment;
  final ValueChanged<PartnerAd> onPick;

  @override
  ConsumerState<FormAdBanner> createState() => _FormAdBannerState();
}

class _FormAdBannerState extends ConsumerState<FormAdBanner> {
  /// The partners shown last: kept while those of a new place load (no blink).
  List<PartnerAd>? _last;

  @override
  Widget build(BuildContext context) {
    final lat = widget.lat, lng = widget.lng;
    void onPick(PartnerAd ad) => widget.onPick(ad);
    const padding = EdgeInsets.only(top: 10);
    final settings = ref.watch(adSettingsProvider).value;
    if (settings == null || !settings.adsEnabled) return const SizedBox.shrink();

    var partners = const <PartnerAd>[];
    double? qLat = roundCoord(lat), qLng = roundCoord(lng);
    if (ref.watch(adsDemoProvider)) {
      partners = demoPartners;
    } else if (settings.partners) {
      if (qLat == null || qLng == null) {
        // Creating an event is about places: here the ad may ask for the location.
        final origin = ref.watch(devicePositionProvider);
        if (!origin.hasValue && !origin.hasError) return const SizedBox.shrink();
        // Allowed now: the other slots of the session can use it too.
        if (origin.value != null && ref.read(quietPositionProvider).value == null) {
          Future.microtask(() => ref.invalidate(quietPositionProvider));
        }
        (qLat, qLng) = (roundCoord(origin.value?.latitude), roundCoord(origin.value?.longitude));
      }
      final list = ref.watch(partnerAdsProvider((placement: AdPlacement.rdvForm.serverKey!, lat: qLat, lng: qLng)));
      if (list.isLoading && !list.hasValue) {
        if (_last == null) return const SizedBox.shrink();
        partners = _last!;
      } else {
        partners = _last = list.value ?? const [];
      }
    }

    partners = partnersFor(partners, widget.moment);
    if (partners.isNotEmpty) {
      final ad = partners.first;
      return Padding(
        padding: padding,
        child: PartnerBanner(
          key: ValueKey(ad.id),
          ad: ad,
          onTap: () async {
            ref.read(adTrackerProvider).track(ad, 'click');
            final q = {
              'start': ad.id,
              'pick': '1',
              if (qLat != null && qLng != null) ...{'lat': '$qLat', 'lng': '$qLng'},
            };
            final picked = await context.push<PartnerAd>(Uri(path: '/partners', queryParameters: q).toString());
            if (picked != null) onPick(picked);
          },
        ),
      );
    }
    const house = Padding(padding: padding, child: HouseAdBanner());
    if (!settings.networks) return house;
    return ref.watch(adsServiceProvider).nativeAd(context, AdPlacement.rdvForm, padding: padding, compact: true, fallback: house);
  }
}
