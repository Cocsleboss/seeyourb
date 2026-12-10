// Google AdMob native ads (Meta Audience Network comes through AdMob
// mediation: gma_mediation_meta, no code here). Used where no partner covers
// the user and the admins left networks on.
//
// Before the first ad of a launch: the consent form (Google UMP: shown to
// EEA / UK users when a GDPR message is published in AdMob → Privacy &
// messaging), then App Tracking Transparency on iOS, then the SDK starts.
// Ads load only if consent allows it; the SDK applies the user's choice
// (personalized or not) by itself.
import 'dart:async';
import 'dart:io';

import 'package:app_tracking_transparency/app_tracking_transparency.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:google_mobile_ads/google_mobile_ads.dart';

import '../core/theme.dart';
import 'ads.dart';

abstract final class AdMobIds {
  /// The native advanced unit (one for every placement for now).
  static const _androidNative = 'ca-app-pub-2677762049193782/5707578972';

  /// No iOS app in AdMob yet: no network ads on iOS release builds.
  static const String? _iosNative = null;

  // Google's test units: debug builds never show real ads.
  static const _testAndroid = 'ca-app-pub-3940256099942544/2247696110';
  static const _testIos = 'ca-app-pub-3940256099942544/3986624511';

  /// `--dart-define=ADMOB_TEST=true`: Google's test ads in a release build too
  /// (to check the integration before AdMob serves real ads to the app).
  static const _forceTest = bool.fromEnvironment('ADMOB_TEST');

  static String? get nativeUnit {
    final real = kReleaseMode && !_forceTest;
    if (Platform.isAndroid) return real ? _androidNative : _testAndroid;
    if (Platform.isIOS) return real ? _iosNative : _testIos;
    return null;
  }
}

/// Consent → ATT → SDK start, once per launch, the first time a network ad
/// is needed. false: no network ad this time (no consent, error…).
final adMobReadyProvider = FutureProvider<bool>((ref) async {
  try {
    final updated = Completer<void>();
    ConsentInformation.instance.requestConsentInfoUpdate(
      ConsentRequestParameters(),
      () => updated.complete(),
      (_) => updated.complete(), // offline…: the last known consent still applies
    );
    await updated.future;
    await ConsentForm.loadAndShowConsentFormIfRequired((_) {});
    if (Platform.isIOS && await AppTrackingTransparency.trackingAuthorizationStatus == TrackingStatus.notDetermined) {
      // Asked right after the consent form closes would be refused by iOS.
      await Future<void>.delayed(const Duration(milliseconds: 400));
      await AppTrackingTransparency.requestTrackingAuthorization();
    }
    if (!await ConsentInformation.instance.canRequestAds()) {
      debugPrint('AdMob: consent does not allow ads (${await ConsentInformation.instance.getConsentStatus()})');
      return false;
    }
    await MobileAds.instance.initialize();
    return true;
  } catch (e) {
    debugPrint('AdMob: $e');
    return false;
  }
});

/// EEA / UK users must be able to change their ad consent: Settings shows a
/// row when this is true.
final adPrivacyOptionsProvider = FutureProvider<bool>((ref) async {
  if (ref.watch(adsServiceProvider) is! AdMobAdsService) return false;
  if (!(await ref.watch(adSettingsProvider.future)).networks) return false;
  // Known once this launch's consent update is done (also after a refusal: the user may change their mind).
  await ref.watch(adMobReadyProvider.future);
  try {
    return await ConsentInformation.instance.getPrivacyOptionsRequirementStatus() == PrivacyOptionsRequirementStatus.required;
  } catch (_) {
    return false;
  }
});

Future<void> showAdPrivacyOptions() => ConsentForm.showPrivacyOptionsForm((_) {});

class AdMobAdsService implements AdsService {
  const AdMobAdsService();
  @override
  Widget nativeAd(BuildContext context, AdPlacement placement, {EdgeInsets padding = EdgeInsets.zero, bool compact = false, required Widget fallback}) =>
      _AdMobNative(placement: placement, padding: padding, compact: compact, fallback: fallback);
}

/// Loads its own native ad ("small" template, in the app's colours) once the
/// SDK is ready; nothing until it's loaded, nothing if there's no fill.
class _AdMobNative extends ConsumerStatefulWidget {
  const _AdMobNative({required this.placement, required this.padding, required this.compact, required this.fallback});
  final AdPlacement placement;
  final EdgeInsets padding;
  final bool compact;

  /// Shown when no ad comes (no consent, no fill, error).
  final Widget fallback;

  @override
  ConsumerState<_AdMobNative> createState() => _AdMobNativeState();
}

class _AdMobNativeState extends ConsumerState<_AdMobNative> {
  NativeAd? _ad;
  bool _requested = false;
  bool _loaded = false;
  bool _failed = false;

  void _load() {
    final unit = AdMobIds.nativeUnit;
    if (unit == null || _requested) return;
    _requested = true;
    final c = context.colors;
    _ad = NativeAd(
      adUnitId: unit,
      request: const AdRequest(),
      nativeTemplateStyle: NativeTemplateStyle(
        templateType: TemplateType.small,
        mainBackgroundColor: c.card,
        cornerRadius: 10,
        callToActionTextStyle: NativeTemplateTextStyle(textColor: Colors.white, backgroundColor: Palette.brand600, size: 14),
        primaryTextStyle: NativeTemplateTextStyle(textColor: c.text, size: 15),
        secondaryTextStyle: NativeTemplateTextStyle(textColor: c.textMuted, size: 13),
        tertiaryTextStyle: NativeTemplateTextStyle(textColor: c.textSubtle, size: 13),
      ),
      listener: NativeAdListener(
        onAdLoaded: (_) {
          if (mounted) setState(() => _loaded = true);
        },
        onAdFailedToLoad: (ad, error) {
          debugPrint('AdMob ${widget.placement.name}: ${error.code} ${error.message}');
          ad.dispose();
          _ad = null;
          if (mounted) setState(() => _failed = true);
        },
      ),
    )..load();
  }

  @override
  void dispose() {
    _ad?.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final ready = ref.watch(adMobReadyProvider);
    if (ready.value == true && !_requested) WidgetsBinding.instance.addPostFrameCallback((_) => mounted ? _load() : null);
    // No consent / SDK error, or no ad for this request: our own tile instead.
    if (ready.value == false || ready.hasError || _failed) return widget.fallback;
    final ad = _ad;
    if (!_loaded || ad == null) return const SizedBox.shrink();
    // The small template needs 90–200 px of height (it has its own "Ad" badge).
    final view = ConstrainedBox(
      constraints: BoxConstraints(minHeight: 90, maxHeight: widget.compact ? 110 : 200),
      child: AdWidget(ad: ad),
    );
    return Padding(
      padding: widget.padding,
      child: widget.compact ? AdBannerFrame(child: view) : SponsoredFrame(child: view),
    );
  }
}
