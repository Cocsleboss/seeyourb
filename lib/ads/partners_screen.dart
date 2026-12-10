// "Partenaires": the partners around me (or around a city I type), one sheet
// per partner, swiped sideways. Opened from an ad tile (on that partner), or
// from the form's banner in "pick" mode: the main button then fills the
// rendezvous' place instead of starting a new one.
import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:intl/intl.dart';
import 'package:latlong2/latlong.dart';
import 'package:lucide_icons_flutter/lucide_icons.dart';
import 'package:url_launcher/url_launcher.dart';

import '../core/i18n.dart';
import '../core/theme.dart';
import '../data/providers.dart';
import '../features/rdv/rdv_form_screen.dart';
import '../maps/maps.dart';
import '../ui/feedback.dart';
import '../ui/kit.dart';
import '../ui/scaffold.dart';
import 'ads.dart';
import 'partner_widgets.dart';

typedef _SearchKey = ({double? lat, double? lng});

/// Every partner covering the point (null: my home city), nearest first. The
/// category chips filter this list, so only categories present here get a chip.
final _partnerSearchProvider = FutureProvider.autoDispose.family<List<PartnerAd>, _SearchKey>((ref, k) async {
  if (ref.watch(adsDemoProvider)) return demoPartners;
  return ref.watch(apiProvider).partnerAdsSearch(lat: k.lat, lng: k.lng, limit: 100);
});

/// The partner the screen opens on (it may be outside the list: another city, a filter…).
final _startAdProvider = FutureProvider.autoDispose.family<PartnerAd?, ({String id, double? lat, double? lng})>((ref, k) async {
  if (ref.watch(adsDemoProvider)) return demoPartners.where((a) => a.id == k.id).firstOrNull;
  return ref.watch(apiProvider).getPartnerAd(k.id, lat: k.lat, lng: k.lng).catchError((_) => null);
});

class PartnersScreen extends ConsumerStatefulWidget {
  const PartnersScreen({super.key, this.startId, this.pick = false, this.lat, this.lng});

  /// Opens on this partner.
  final String? startId;

  /// From the form's banner: "Choisir ce lieu" pops the chosen [PartnerAd].
  final bool pick;

  /// Where to look (the form's place); else my position, else my home city.
  final double? lat;
  final double? lng;

  @override
  ConsumerState<PartnersScreen> createState() => _PartnersScreenState();
}

class _PartnersScreenState extends ConsumerState<PartnersScreen> {
  final _q = TextEditingController();
  final _focus = FocusNode();
  Timer? _debounce;
  int _seq = 0;
  List<PlaceResult> _cities = const [];
  bool _searching = false;

  /// A searched city or my asked position; null: the form's place, else my quiet position / home city.
  LatLng? _origin;
  String? _cityName;
  String? _category;

  /// Still on the partner I tapped (until I change the city or the category).
  bool _useStart = true;
  PageController _pages = PageController(viewportFraction: 0.92);
  int _page = 0;

  @override
  void initState() {
    super.initState();
    if (widget.lat != null && widget.lng != null) _origin = LatLng(widget.lat!, widget.lng!);
    _focus.addListener(() => setState(() {}));
  }

  @override
  void dispose() {
    _debounce?.cancel();
    _q.dispose();
    _focus.dispose();
    _pages.dispose();
    super.dispose();
  }

  /// Back to the first sheet (a new list). The old controller is still
  /// attached during this frame: freed after it.
  void _resetPages() {
    final old = _pages;
    _pages = PageController(viewportFraction: 0.92);
    _page = 0;
    WidgetsBinding.instance.addPostFrameCallback((_) => old.dispose());
  }

  void _onCityChanged(String v) {
    _debounce?.cancel();
    if (v.trim().length < 2) {
      setState(() => (_cities = const [], _searching = false));
      return;
    }
    setState(() => _searching = true);
    final seq = ++_seq;
    final lang = Localizations.localeOf(context).languageCode;
    _debounce = Timer(const Duration(milliseconds: 400), () async {
      try {
        final r = await ref.read(placeSearchProvider).search(v, lang: lang, cities: true);
        if (mounted && seq == _seq) setState(() => _cities = r);
      } catch (_) {
        if (mounted && seq == _seq) setState(() => _cities = const []);
      } finally {
        if (mounted && seq == _seq) setState(() => _searching = false);
      }
    });
  }

  void _pickCity(PlaceResult city) {
    _focus.unfocus();
    _q.text = city.name;
    setState(() {
      _origin = LatLng(city.lat, city.lng);
      _cityName = city.name;
      _cities = const [];
      _useStart = false;
      _resetPages();
    });
  }

  /// Clears the city: back to the form's place, else my position / home city.
  void _clearCity() {
    _q.clear();
    _seq++;
    setState(() {
      _cities = const [];
      _searching = false;
      _cityName = null;
      _origin = widget.lat != null && widget.lng != null ? LatLng(widget.lat!, widget.lng!) : null;
      _resetPages();
    });
  }

  Future<void> _aroundMe() async {
    _focus.unfocus();
    _q.clear();
    _seq++;
    setState(() => (_cities = const [], _searching = false, _cityName = null));
    final pos = await ref.refresh(devicePositionProvider.future).catchError((_) => null);
    if (!mounted) return;
    if (pos == null) {
      showToast(tr.partnersNoLocation, kind: ToastKind.error);
    } else {
      ref.invalidate(quietPositionProvider);
    }
    setState(() {
      _origin = pos;
      _useStart = false;
      _resetPages();
    });
  }

  void _setCategory(String? v) => setState(() {
        _category = v;
        _useStart = false;
        _resetPages();
      });

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    final demo = ref.watch(adsDemoProvider);
    final quiet = _origin == null && !demo ? ref.watch(quietPositionProvider) : null;
    final waitingPosition = quiet != null && !quiet.hasValue && !quiet.hasError;
    final origin = _origin ?? quiet?.value;
    final lat = roundCoord(origin?.latitude), lng = roundCoord(origin?.longitude);
    final all = waitingPosition ? null : ref.watch(_partnerSearchProvider((lat: lat, lng: lng)));
    // No empty tabs: a chip only for the categories that have partners here.
    final available = {...?all?.value?.map((a) => a.category)};
    final category = available.contains(_category) ? _category : null;

    Widget content;
    if (_focus.hasFocus && (_q.text.trim().length >= 2 && _q.text != _cityName)) {
      content = _CityResults(results: _cities, searching: _searching, onPick: _pickCity);
    } else if (waitingPosition) {
      content = const Center(child: CircularProgressIndicator());
    } else {
      final results = all!;
      final start = widget.startId != null && _useStart ? ref.watch(_startAdProvider((id: widget.startId!, lat: lat, lng: lng))) : null;
      if ((results.isLoading && !results.hasValue) || (start != null && start.isLoading && !start.hasValue)) {
        content = const Center(child: CircularProgressIndicator());
      } else if (results.hasError && !results.hasValue) {
        content = Padding(
          padding: const EdgeInsets.all(16),
          child: ErrorCard(error: results.error!, onRetry: () => ref.invalidate(_partnerSearchProvider)),
        );
      } else {
        final first = start?.value;
        final ads = [
          ?first,
          ...results.requireValue.where((a) => a.id != first?.id && (category == null || a.category == category)),
        ];
        content = ads.isEmpty
            ? ListView(padding: const EdgeInsets.all(16), children: [
                EmptyState(
                  icon: LucideIcons.mapPinOff,
                  title: _cityName != null ? tr.partnersNoneIn(_cityName!) : tr.partnersNoneHere,
                  message: tr.partnersTryCity,
                ),
              ])
            : _Carousel(
                ads: ads,
                controller: _pages,
                page: _page.clamp(0, ads.length - 1),
                pick: widget.pick,
                onPage: (i) => setState(() => _page = i),
              );
      }
    }

    return AppScaffold(
      title: tr.partnersTitle,
      back: true,
      help: false,
      body: GestureDetector(
        onTap: () => _focus.unfocus(),
        behavior: HitTestBehavior.translucent,
        child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 8, 16, 10),
            child: ValueListenableBuilder(
              valueListenable: _q,
              builder: (context, value, _) => TextField(
                controller: _q,
                focusNode: _focus,
                onChanged: _onCityChanged,
                textInputAction: TextInputAction.search,
                style: TextStyle(fontSize: 16, color: c.text),
                decoration: InputDecoration(
                  hintText: tr.partnersCityHint,
                  prefixIcon: Icon(LucideIcons.search, size: 19, color: c.textMuted),
                  prefixIconConstraints: const BoxConstraints(minWidth: 40, minHeight: 0),
                  suffixIcon: value.text.isEmpty
                      ? null
                      : IconButton(tooltip: tr.clear, icon: Icon(LucideIcons.x, size: 18, color: c.textMuted), onPressed: _clearCity),
                ),
              ),
            ),
          ),
          ChipRow(children: [
            AppChip(tr.partnersAroundMe, icon: LucideIcons.locateFixed, selected: _cityName == null, onTap: _aroundMe),
            // "Tous" and the categories only when there is a choice to make.
            if (available.length > 1) ...[
              AppChip(tr.filterAll, selected: category == null, onTap: () => _setCategory(null)),
              for (final cat in partnerCategories)
                if (available.contains(cat))
                  AppChip(partnerCategoryLabel(cat), icon: partnerCategoryIcon(cat), selected: category == cat, onTap: () => _setCategory(cat)),
            ],
          ]),
          const SizedBox(height: 10),
          Expanded(child: content),
        ]),
      ),
    );
  }
}

class _CityResults extends StatelessWidget {
  const _CityResults({required this.results, required this.searching, required this.onPick});
  final List<PlaceResult> results;
  final bool searching;
  final ValueChanged<PlaceResult> onPick;

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    if (results.isEmpty) {
      return Padding(
        padding: const EdgeInsets.all(24),
        child: searching
            ? const Align(alignment: Alignment.topCenter, child: CircularProgressIndicator())
            : Text(tr.noResults, textAlign: TextAlign.center, style: TextStyle(color: c.textMuted)),
      );
    }
    return ListView(padding: const EdgeInsets.symmetric(horizontal: 16), children: [
      RowsCard(children: [
        for (final r in results)
          ListTile(
            leading: Icon(LucideIcons.building2, color: c.brandText),
            title: Text(r.name, style: TextStyle(fontWeight: FontWeight.w600, color: c.text)),
            subtitle: r.country == null ? null : Text(r.country!, style: TextStyle(color: c.textMuted, fontSize: 13.5)),
            onTap: () => onPick(r),
          ),
      ]),
    ]);
  }
}

class _Carousel extends StatelessWidget {
  const _Carousel({required this.ads, required this.controller, required this.page, required this.pick, required this.onPage});
  final List<PartnerAd> ads;
  final PageController controller;
  final int page;
  final bool pick;
  final ValueChanged<int> onPage;

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    return Column(children: [
      Expanded(
        child: PageView.builder(
          key: ObjectKey(controller),
          controller: controller,
          itemCount: ads.length,
          onPageChanged: onPage,
          itemBuilder: (_, i) => Padding(
            padding: const EdgeInsets.symmetric(horizontal: 5),
            child: _PartnerSheet(key: ValueKey(ads[i].id), ad: ads[i], pick: pick),
          ),
        ),
      ),
      Padding(
        padding: const EdgeInsets.fromLTRB(16, 10, 16, 16),
        child: ads.length > 12
            ? Text('${page + 1} / ${ads.length}', style: TextStyle(color: c.textMuted, fontWeight: FontWeight.w600))
            : Row(mainAxisAlignment: MainAxisAlignment.center, children: [
                for (var i = 0; i < ads.length; i++)
                  AnimatedContainer(
                    duration: const Duration(milliseconds: 180),
                    margin: const EdgeInsets.symmetric(horizontal: 3),
                    width: i == page ? 16 : 6,
                    height: 6,
                    decoration: BoxDecoration(color: i == page ? Palette.brand600 : c.border, borderRadius: BorderRadius.circular(3)),
                  ),
              ]),
      ),
    ]);
  }
}

String _km(double km) => '${NumberFormat(km < 10 ? '0.#' : '0', currentLanguage).format(km)} km';

/// One partner: picture, category, title, description, address and map, actions.
class _PartnerSheet extends ConsumerStatefulWidget {
  const _PartnerSheet({super.key, required this.ad, required this.pick});
  final PartnerAd ad;
  final bool pick;

  @override
  ConsumerState<_PartnerSheet> createState() => _PartnerSheetState();
}

class _PartnerSheetState extends ConsumerState<_PartnerSheet> {
  @override
  void initState() {
    super.initState();
    ref.read(adTrackerProvider).impression(widget.ad, 'carousel');
  }

  void _open(String kind, Uri uri) {
    if (kind.isNotEmpty) ref.read(adTrackerProvider).track(widget.ad, kind);
    launchUrl(uri, mode: LaunchMode.externalApplication).catchError((_) => false);
  }

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    final ad = widget.ad;
    final address = [ad.placeName, ad.address ?? ad.city].whereType<String>().join(', ');
    final website = Uri.tryParse(ad.website ?? '');
    return Container(
      decoration: BoxDecoration(
        color: c.card,
        borderRadius: BorderRadius.circular(Radii.card),
        border: Border.all(color: c.border),
      ),
      clipBehavior: Clip.antiAlias,
      child: SingleChildScrollView(
        child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
          AspectRatio(aspectRatio: 16 / 9, child: PartnerImage(ad: ad, radius: 0)),
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 14, 16, 16),
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Row(children: [
                Pill(partnerCategoryLabel(ad.category), tone: Tone.brand, icon: partnerCategoryIcon(ad.category)),
                const SizedBox(width: 8),
                Pill(tr.sponsored),
                const Spacer(),
                if (ad.km != null) Text(_km(ad.km!), style: TextStyle(color: c.textMuted, fontSize: 13, fontWeight: FontWeight.w600)),
              ]),
              const SizedBox(height: 10),
              Text(ad.title, style: TextStyle(fontSize: 19, fontWeight: FontWeight.w700, color: c.text, height: 1.25)),
              if (ad.description != null) ...[
                const SizedBox(height: 6),
                Text(ad.description!, style: TextStyle(fontSize: 14.5, color: c.textMuted, height: 1.4)),
              ],
              if (address.isNotEmpty) ...[
                const SizedBox(height: 12),
                Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Padding(padding: const EdgeInsets.only(top: 2), child: Icon(LucideIcons.mapPin, size: 16, color: c.textSubtle)),
                  const SizedBox(width: 6),
                  Expanded(child: Text(address, style: TextStyle(fontSize: 14, color: c.text, height: 1.35))),
                ]),
              ],
              const SizedBox(height: 12),
              PlaceMapCard(lat: ad.lat, lng: ad.lng, label: ad.placeLabel, height: 140),
              const SizedBox(height: 14),
              AppButton(
                widget.pick ? tr.partnerPickPlace : tr.partnerCreateRdv,
                icon: widget.pick ? LucideIcons.check : LucideIcons.calendarPlus,
                full: true,
                onPressed: () => widget.pick ? context.pop(ad) : context.push('/rdv/new', extra: RdvPrefill.fromPartner(ad)),
              ),
              const SizedBox(height: 10),
              Wrap(spacing: 8, runSpacing: 8, children: [
                AppButton(tr.partnerDirections, icon: LucideIcons.navigation, size: ButtonSize.sm, variant: ButtonVariant.secondary, onPressed: () {
                  ref.read(adTrackerProvider).track(ad, 'directions');
                  openInMaps(ad.lat, ad.lng, ad.placeLabel);
                }),
                if (website != null && website.hasScheme)
                  AppButton(tr.partnerWebsite,
                      icon: LucideIcons.globe, size: ButtonSize.sm, variant: ButtonVariant.secondary, onPressed: () => _open('website', website)),
                if (ad.instagram != null)
                  AppButton('Instagram',
                      icon: LucideIcons.atSign,
                      size: ButtonSize.sm,
                      variant: ButtonVariant.secondary,
                      onPressed: () => _open('', Uri.https('instagram.com', '/${ad.instagram}'))),
                if (ad.phone != null)
                  AppButton(tr.partnerCall,
                      icon: LucideIcons.phone,
                      size: ButtonSize.sm,
                      variant: ButtonVariant.secondary,
                      onPressed: () => _open('', Uri(scheme: 'tel', path: ad.phone!.replaceAll(RegExp(r'[^0-9+]'), '')))),
              ]),
            ]),
          ),
        ]),
      ),
    );
  }
}
