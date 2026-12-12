// Coach marks: the screen dims, one element is lit, a one-sentence bubble
// explains it.
//
// Elements wrap themselves in a CoachTarget (with the Tip they explain). Two
// ways bubbles show up:
//   • on their own, only right when a screen opens, and only the first time it
//     opens with something essential on it (Tip.essential): one short tour of
//     those parts (Suivant / Passer / Désactiver les tutoriels), then never again on that
//     screen. Nothing pops up later in the visit (scroll, toggle, a sheet
//     closing, an element showing up), and a concept explained somewhere is
//     never explained again elsewhere. The first tour ends on the "?";
//   • the "?" of the page (HelpButton): every element of the page, in order.
// A screen "opens" when its "?" becomes the one the user can reach (a sheet or
// a dialog over it doesn't count: coming back from it isn't an opening).
// An "action" element can be used while lit: the tap goes through to it and
// the tour ends. Tours scroll to what they explain, then scroll back.
import 'dart:async';
import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/scheduler.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:lucide_icons_flutter/lucide_icons.dart';

import '../../core/i18n.dart';
import '../../core/theme.dart';
import '../../ui/feedback.dart';
import '../../ui/kit.dart';
import 'onboarding_state.dart';

export 'tips.dart' show Tip;

/* ------------------------------- targets ------------------------------- */

/// An element of the app explained by a bubble.
class CoachTarget extends ConsumerStatefulWidget {
  const CoachTarget({
    super.key,
    required this.tip,
    required this.child,
    this.radius = Radii.button,
    this.circle = false,
    this.action = false,
    this.padding = 6,
    this.trim = EdgeInsets.zero,
    this.enabled = true,
  });
  final Tip tip;
  final Widget child;

  /// Corner radius of the lit area (the element's own, plus [padding]).
  final double radius;
  final bool circle;

  /// The bubble asks to tap this element: taps go through to it.
  final bool action;

  /// Space around the element in the lit area.
  final double padding;

  /// Spacing of the wrapped widget left out of the lit area (e.g. the 16 px
  /// under a LabeledField, the space above a SectionTitle).
  final EdgeInsets trim;

  /// false: just the child (e.g. only the first row of a list is explained).
  final bool enabled;

  @override
  ConsumerState<CoachTarget> createState() => _CoachTargetState();
}

class _CoachTargetState extends ConsumerState<CoachTarget> {
  late final CoachController _coach;
  late final _reg = CoachReg._(this);

  @override
  void initState() {
    super.initState();
    _coach = ref.read(coachProvider);
    if (widget.enabled) _coach._register(_reg);
  }

  @override
  void didUpdateWidget(CoachTarget old) {
    super.didUpdateWidget(old);
    if (old.enabled != widget.enabled) widget.enabled ? _coach._register(_reg) : _coach._unregister(_reg);
  }

  @override
  void dispose() {
    _coach._unregister(_reg);
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    _reg.route = ModalRoute.of(context);
    if (widget.tip == Tip.help) _reg.screen = _screenOf(context);
    return Listener(onPointerDown: widget.enabled ? (_) => _coach._targetPressed(_reg) : null, child: widget.child);
  }
}

/// The screen a page is, whatever it shows: its route template ("/rdv/:id"),
/// not its location (one per contact or event).
String? _screenOf(BuildContext context) {
  try {
    final s = GoRouterState.of(context);
    final full = s.fullPath;
    return full != null && full.isNotEmpty ? full : s.uri.path;
  } catch (_) {
    return ModalRoute.of(context)?.settings.name;
  }
}

class CoachReg {
  CoachReg._(this._state);
  final _CoachTargetState _state;
  ModalRoute<dynamic>? route;

  /// The "?" of a page: which screen it is.
  String? screen;

  CoachTarget get widget => _state.widget;
  Tip get tip => widget.tip;
  bool get mounted => _state.mounted;
  BuildContext get context => _state.context;

  RenderBox? get _box {
    if (!mounted) return null;
    final o = context.findRenderObject();
    return o is RenderBox && o.attached && o.hasSize ? o : null;
  }

  /// Where it is, in [ancestor]'s coordinates (the screen if null).
  Rect? rect([RenderObject? ancestor]) {
    final box = _box;
    if (box == null) return null;
    final local = widget.trim.deflateRect(Offset.zero & box.size);
    if (local.width <= 0 || local.height <= 0) return null;
    return MatrixUtils.transformRect(box.getTransformTo(ancestor), local);
  }

  /// The visible part of the scrolling areas around it (the screen if none).
  Rect? viewport([RenderObject? ancestor]) {
    if (!mounted) return null;
    Rect? clip;
    var s = Scrollable.maybeOf(context);
    while (s != null) {
      final o = s.context.findRenderObject();
      if (o is RenderBox && o.attached && o.hasSize) {
        final r = MatrixUtils.transformRect(o.getTransformTo(ancestor), Offset.zero & o.size);
        clip = clip == null ? r : clip.intersect(r);
      }
      s = Scrollable.maybeOf(s.context);
    }
    return clip;
  }

  bool get insideScrollable => mounted && Scrollable.maybeOf(context) != null;
}

/* ------------------------------ controller ------------------------------ */

final coachProvider = Provider<CoachController>((ref) {
  final c = CoachController._(ref);
  ref.listen(onboardingProvider, (_, _) => c._sync(), fireImmediately: false);
  ref.onDispose(c._dispose);
  return c;
});

class CoachController {
  CoachController._(this._ref);
  final Ref _ref;
  final _regs = <CoachReg>[];
  Timer? _poll;
  _Tour? _tour;
  // Time counted in polling ticks (also right in tests, where the clock is fake).
  int _tickNo = 0;

  static const _pollEvery = Duration(milliseconds: 350);

  /// A tour starts once the screen has been there ~1 s and its elements are
  /// still; past ~4 s the visit has begun and nothing shows any more.
  static const _settleTicks = 3;
  static const _stillTicks = 2;
  static const _openTicks = 12;

  /// The screen the user is on (its "?"), since when, and what it showed.
  CoachReg? _page;
  int _pageSince = 0;
  String? _layout;
  int _layoutSince = 0;

  OnboardingState get _ob => _ref.read(onboardingProvider);

  void _register(CoachReg r) {
    if (_regs.contains(r)) return;
    _regs.add(r);
    _sync();
  }

  void _unregister(CoachReg r) {
    _regs.remove(r);
    if (identical(_page, r)) _page = null;
    _sync();
  }

  bool _disposed = false;

  void _dispose() {
    _disposed = true;
    _poll?.cancel();
    _tour?.close(finished: false);
  }

  /// Polls only while a page not toured yet is around and something essential
  /// is still to explain.
  void _sync() {
    if (_disposed) return;
    final ob = _ob;
    final wanted = _tour == null &&
        ob.autoTips &&
        _regs.any((r) => r.tip == Tip.help && r.mounted && !ob.screens.contains(r.screen)) &&
        _regs.any((r) => r.tip.essential && ob.shows(r.tip));
    if (wanted && _poll == null) {
      _poll = Timer.periodic(_pollEvery, (_) => _tick());
    } else if (!wanted) {
      _poll?.cancel();
      _poll = null;
    }
  }

  bool get _keyboardOpen => WidgetsBinding.instance.platformDispatcher.views.any((v) => v.viewInsets.bottom > 0);

  /// The part of [r] a bubble can light, if the user can see and reach it.
  Rect? _reachable(CoachReg r) {
    final rect = r.rect();
    if (rect == null || rect.isEmpty) return null;
    final clip = r.viewport();
    final visible = clip == null ? rect : rect.intersect(clip);
    if (visible.width <= 0 || visible.height < math.min(rect.height, 44)) return null;
    // Something on top (sheet, dialog, another page, an offstage tab)?
    final binding = WidgetsBinding.instance;
    final view = binding.platformDispatcher.implicitView ?? binding.platformDispatcher.views.firstOrNull;
    if (view == null) return null;
    final box = r._box!;
    // A tap lands on the element or inside it (e.g. on its button's label).
    bool inside(HitTestEntry e) {
      final t = e.target;
      for (RenderObject? o = t is RenderObject ? t : null; o != null; o = o.parent) {
        if (identical(o, box)) return true;
      }
      return false;
    }

    // A few points: the centre may fall in a gap (between two buttons).
    for (final (fx, fy) in const [(0.5, 0.5), (0.25, 0.5), (0.75, 0.5), (0.5, 0.25), (0.5, 0.75)]) {
      final result = HitTestResult();
      binding.hitTestInView(result, Offset(visible.left + visible.width * fx, visible.top + visible.height * fy), view.viewId);
      if (result.path.any(inside)) return visible;
    }
    return null;
  }

  void _tick() {
    if (_tour != null) return;
    final ob = _ob;
    if (!ob.autoTips) return _sync();
    final now = ++_tickNo;
    if (_keyboardOpen) return;
    // The page the user is on: the one whose "?" they can reach.
    CoachReg? page;
    for (final r in _regs) {
      if (r.tip == Tip.help && r.mounted && TickerMode.valuesOf(r.context).enabled && _reachable(r) != null) {
        page = r;
        break;
      }
    }
    // Covered (sheet, dialog, a page without "?"): the visit goes on under it.
    if (page == null) return;
    if (!identical(page, _page)) {
      _page = page;
      _pageSince = now;
      _layout = null;
    }
    final screen = page.screen;
    if (screen == null || ob.screens.contains(screen) || now - _pageSince > _openTicks) return;

    // Its essential parts not explained yet (once per concept).
    final seen = <Tip>{};
    final steps = <(CoachReg, Rect)>[];
    for (final r in _regs) {
      if (!r.mounted || r.route != page.route || !r.tip.essential || !ob.shows(r.tip)) continue;
      if (!TickerMode.valuesOf(r.context).enabled) continue;
      final rect = r.rect();
      if (rect == null || rect.isEmpty || !seen.add(r.tip)) continue;
      steps.add((r, rect));
    }
    if (steps.isEmpty) return;
    // Wait for the page to settle (data loading, transitions).
    final layout = [for (final (r, rect) in steps) '${r.tip.name}@${rect.left.round()},${rect.top.round()},${rect.width.round()},${rect.height.round()}'].join(';');
    if (layout != _layout) {
      _layout = layout;
      _layoutSince = now;
    }
    if (now - _pageSince < _settleTicks || now - _layoutSince < _stillTicks) return;

    steps.sort((a, b) {
      final dy = a.$2.top - b.$2.top;
      return dy.abs() > 1 ? dy.sign.toInt() : (a.$2.left - b.$2.left).sign.toInt();
    });
    _ref.read(onboardingProvider.notifier).markScreen(screen);
    // The very first tour ends on the "?": where to find all this again.
    _start([for (final s in steps) s.$1, if (ob.shows(Tip.help)) page], help: false);
  }

  void _start(List<CoachReg> steps, {required bool help}) {
    final ctx = steps.first.context;
    final overlay = Overlay.maybeOf(ctx, rootOverlay: true);
    if (overlay == null) return;
    _poll?.cancel();
    _poll = null;
    late final _Tour tour;
    tour = _Tour(
      steps: steps,
      help: help,
      onShown: (r) {
        if (!_disposed) _ref.read(onboardingProvider.notifier).markDone(r.tip);
      },
      onSkipAll: () {
        if (!_disposed) _ref.read(onboardingProvider.notifier).skipAll();
      },
      onClosed: () {
        if (_tour == tour) _tour = null;
        _sync();
      },
    );
    _tour = tour;
    overlay.insert(tour.entry);
  }

  /// For tests: the bubble on screen, its lit area and the element's place.
  @visibleForTesting
  ({Tip tip, Rect? hole, Rect? target})? get debugBubble {
    final t = _tour;
    return t == null ? null : (tip: t.current.tip, hole: t.hole, target: t.current.rect());
  }

  void _targetPressed(CoachReg r) {
    final t = _tour;
    if (t != null && t.current == r && r.widget.action) t.close(finished: true);
  }

  /// The "?" of a page: every element of that page, top to bottom.
  /// false when the page has nothing to explain.
  bool showHelp(BuildContext pageContext) {
    final route = ModalRoute.of(pageContext);
    final seen = <Tip>{};
    final steps = <(CoachReg, Rect)>[];
    for (final r in _regs) {
      if (!r.mounted || r.route != route || r.tip == Tip.help || !TickerMode.valuesOf(r.context).enabled) continue;
      final rect = r.rect();
      if (rect == null || rect.isEmpty || !seen.add(r.tip)) continue;
      steps.add((r, rect));
    }
    if (steps.isEmpty) return false;
    // Fixed elements (top bar, button over the page) in their place, the rest
    // in reading order.
    steps.sort((a, b) {
      final dy = a.$2.top - b.$2.top;
      return dy.abs() > 1 ? dy.sign.toInt() : (a.$2.left - b.$2.left).sign.toInt();
    });
    _tour?.close(finished: false);
    _start([for (final s in steps) s.$1], help: true);
    return true;
  }
}

/* --------------------------------- tour --------------------------------- */

class _Tour {
  _Tour({required this.steps, required this.help, required this.onShown, required this.onSkipAll, required this.onClosed}) {
    entry = OverlayEntry(builder: (_) => _CoachOverlay(tour: this));
  }
  final List<CoachReg> steps;
  final bool help;
  final void Function(CoachReg) onShown;
  final VoidCallback onSkipAll;
  final VoidCallback onClosed;

  /// Where the lists were before the tour scrolled them (put back at the end,
  /// unless the user went on with a lit element).
  final scrolled = <ScrollableState, double>{};
  bool _restore = false;
  late final OverlayEntry entry;
  final index = ValueNotifier(0);
  bool _closed = false;

  /// The lit area, as drawn (tests check it against the element).
  Rect? hole;

  CoachReg get current => steps[index.value];

  void next() {
    if (_closed) return;
    if (index.value + 1 >= steps.length) return close(finished: true, restore: true);
    index.value++;
  }

  void skipAll() {
    onSkipAll();
    close(finished: false, restore: true);
  }

  void close({required bool finished, bool restore = false}) {
    if (_closed) return;
    _closed = true;
    _restore = restore;
    if (entry.mounted) entry.remove();
    onClosed();
  }

  /// Scrolls back to where the user was.
  void _scrollBack() {
    if (!_restore) return;
    for (final MapEntry(key: s, value: px) in scrolled.entries) {
      if (!s.mounted || !s.position.hasPixels || (s.position.pixels - px).abs() < 1) continue;
      s.position.animateTo(px, duration: const Duration(milliseconds: 320), curve: Curves.easeOutCubic);
    }
  }
}

class _CoachOverlay extends StatefulWidget {
  const _CoachOverlay({required this.tour});
  final _Tour tour;
  @override
  State<_CoachOverlay> createState() => _CoachOverlayState();
}

class _CoachOverlayState extends State<_CoachOverlay> with SingleTickerProviderStateMixin {
  late final Ticker _ticker;
  Rect? _hole;
  bool _moving = true;
  double _pulse = 0;
  int _shownIndex = -1;

  _Tour get tour => widget.tour;

  GoRouter? _router;
  String? _location;

  @override
  void initState() {
    super.initState();
    _ticker = createTicker(_onTick)..start();
    tour.index.addListener(_onStep);
    SchedulerBinding.instance.addPostFrameCallback((_) => _onStep());
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    // Another page opened under the bubble (a notification, a redirect): close.
    final router = GoRouter.maybeOf(context);
    if (router != _router) {
      _router?.routerDelegate.removeListener(_onRoute);
      _router = router?..routerDelegate.addListener(_onRoute);
      _location = router?.routerDelegate.currentConfiguration.uri.toString();
    }
  }

  void _onRoute() {
    final now = _router?.routerDelegate.currentConfiguration.uri.toString();
    if (now != _location) tour.close(finished: false);
  }

  @override
  void dispose() {
    tour._scrollBack();
    _router?.routerDelegate.removeListener(_onRoute);
    tour.index.removeListener(_onStep);
    _ticker.dispose();
    super.dispose();
  }

  Future<void> _onStep() async {
    if (tour._closed || !mounted) return;
    final i = tour.index.value;
    final r = tour.current;
    setState(() {
      _moving = true;
      _hole = null;
    });
    if (!r.mounted) return tour.next();
    // Bring it into view, about a third down (room for the bubble), and
    // remember where the lists were.
    final rect = r.rect();
    final view = r.viewport();
    if (r.insideScrollable) {
      for (var sc = Scrollable.maybeOf(r.context); sc != null; sc = Scrollable.maybeOf(sc.context)) {
        if (sc.position.hasPixels) tour.scrolled.putIfAbsent(sc, () => sc!.position.pixels);
      }
      final tall = rect != null && view != null && rect.height > view.height * 0.5;
      try {
        await Scrollable.ensureVisible(r.context,
            alignment: tall ? 0.02 : 0.3, duration: const Duration(milliseconds: 320), curve: Curves.easeOutCubic);
      } catch (_) {}
    }
    if (!mounted || tour._closed || tour.index.value != i) return;
    if (_shownIndex != i) {
      _shownIndex = i;
      tour.onShown(r);
    }
    setState(() => _moving = false);
  }

  void _onTick(Duration elapsed) {
    if (tour._closed) return;
    final r = tour.current;
    if (!r.mounted || r.route?.isCurrent == false) {
      // Gone (list changed): go on with the next one; page closed: stop.
      if (r.mounted || tour.help) {
        tour.next();
      } else {
        tour.close(finished: false);
      }
      return;
    }
    final overlayBox = context.findRenderObject();
    final rect = r.rect(overlayBox);
    final view = r.viewport(overlayBox);
    Rect? hole;
    if (rect != null && !rect.isEmpty) {
      final w = r.widget;
      var h = w.circle
          ? Rect.fromCircle(center: rect.center, radius: rect.longestSide / 2 + w.padding)
          : rect.inflate(w.padding);
      // Only the part on screen: a long section is lit up to the edge of its list.
      if (view != null) {
        final v = view.inflate(w.padding);
        h = h.intersect(v);
      }
      if (h.width > 0 && h.height > 0) hole = h;
    }
    final pulse = r.widget.action ? (math.sin(elapsed.inMilliseconds / 260) + 1) / 2 : 0.0;
    tour.hole = hole;
    if (hole != _hole || (pulse - _pulse).abs() > 0.02) {
      setState(() {
        _hole = hole;
        _pulse = pulse;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    final r = tour.current;
    final w = r.widget;
    final hole = _hole;
    final action = w.action;
    final radius = w.circle ? (hole?.shortestSide ?? 0) / 2 : w.radius + w.padding;
    final last = tour.index.value == tour.steps.length - 1;
    final ready = !_moving && hole != null;

    return BackButtonListener(
      onBackButtonPressed: () async {
        tour.close(finished: false);
        return true;
      },
      child: Material(
        type: MaterialType.transparency,
        child: Stack(children: [
          Positioned.fill(
            child: _PassThroughHole(
              hole: action && ready ? hole : null,
              child: GestureDetector(
                behavior: HitTestBehavior.opaque,
                // A tap beside the bubble goes on.
                onTap: () {
                  if (ready) tour.next();
                },
                child: CustomPaint(
                  painter: _ScrimPainter(hole: hole, radius: radius, ring: Palette.brand500, pulse: action ? _pulse : null),
                  size: Size.infinite,
                ),
              ),
            ),
          ),
          if (hole != null)
            Positioned.fill(
              child: AnimatedOpacity(
                opacity: ready ? 1 : 0,
                duration: const Duration(milliseconds: 160),
                child: CustomMultiChildLayout(
                  delegate: _BubbleLayout(hole: hole, padding: MediaQuery.paddingOf(context)),
                  children: [
                    LayoutId(
                      id: _Slot.bubble,
                      child: _Bubble(
                        text: r.tip.text,
                        index: tour.index.value,
                        count: tour.steps.length,
                        help: tour.help,
                        last: last,
                        onNext: ready ? tour.next : null,
                        onSkip: () => tour.close(finished: false, restore: true),
                        onSkipAll: tour.help ? null : tour.skipAll,
                      ),
                    ),
                    LayoutId(id: _Slot.arrowUp, child: _Arrow(up: true, color: context.colors.card)),
                    LayoutId(id: _Slot.arrowDown, child: _Arrow(up: false, color: context.colors.card)),
                  ],
                ),
              ),
            ),
        ]),
      ),
    );
  }
}

/// Lets taps through inside [hole] (an action bubble: the lit element is used).
class _PassThroughHole extends SingleChildRenderObjectWidget {
  const _PassThroughHole({required this.hole, super.child});
  final Rect? hole;
  @override
  RenderObject createRenderObject(BuildContext context) => _RenderPassThroughHole(hole);
  @override
  void updateRenderObject(BuildContext context, _RenderPassThroughHole renderObject) => renderObject.hole = hole;
}

class _RenderPassThroughHole extends RenderProxyBox {
  _RenderPassThroughHole(this.hole);
  Rect? hole;
  @override
  bool hitTest(BoxHitTestResult result, {required Offset position}) {
    if (hole != null && hole!.contains(position)) return false;
    return super.hitTest(result, position: position);
  }
}

enum _Slot { bubble, arrowUp, arrowDown }

/// The bubble under the lit area if it fits, else above, else where there's
/// most room (over the area: a very tall one); the arrow points at it.
class _BubbleLayout extends MultiChildLayoutDelegate {
  _BubbleLayout({required this.hole, required this.padding});
  final Rect hole;
  final EdgeInsets padding;

  static const _gap = 14.0;
  static const _side = 16.0;
  static const _arrow = Size(20, 10);

  @override
  void performLayout(Size size) {
    final width = math.min(size.width - 2 * _side, 380.0);
    final top = padding.top + 8;
    final bottom = size.height - padding.bottom - 8;
    final b = layoutChild(_Slot.bubble, BoxConstraints(maxWidth: width, minWidth: width, maxHeight: math.max(0, bottom - top)));
    layoutChild(_Slot.arrowUp, BoxConstraints.tight(_arrow));
    layoutChild(_Slot.arrowDown, BoxConstraints.tight(_arrow));
    final x = ((size.width - width) / 2).clamp(_side, size.width - _side - width).toDouble();
    final below = bottom - (hole.bottom + _gap);
    final above = (hole.top - _gap) - top;
    final arrowX = (hole.center.dx - _arrow.width / 2).clamp(x + 18, x + width - 18 - _arrow.width).toDouble();
    const hidden = Offset(-1000, -1000);
    if (b.height <= below) {
      final y = hole.bottom + _gap;
      positionChild(_Slot.bubble, Offset(x, y));
      positionChild(_Slot.arrowUp, Offset(arrowX, y - _arrow.height + 1));
      positionChild(_Slot.arrowDown, hidden);
    } else if (b.height <= above) {
      final y = hole.top - _gap - b.height;
      positionChild(_Slot.bubble, Offset(x, y));
      positionChild(_Slot.arrowDown, Offset(arrowX, y + b.height - 1));
      positionChild(_Slot.arrowUp, hidden);
    } else {
      // Over the lit area, on the side with more room.
      final y = below >= above ? bottom - b.height : top;
      positionChild(_Slot.bubble, Offset(x, y));
      positionChild(_Slot.arrowUp, hidden);
      positionChild(_Slot.arrowDown, hidden);
    }
  }

  @override
  bool shouldRelayout(_BubbleLayout old) => old.hole != hole || old.padding != padding;
}

class _Arrow extends StatelessWidget {
  const _Arrow({required this.up, required this.color});
  final bool up;
  final Color color;
  @override
  Widget build(BuildContext context) => CustomPaint(painter: _ArrowPainter(up, color));
}

class _ArrowPainter extends CustomPainter {
  _ArrowPainter(this.up, this.color);
  final bool up;
  final Color color;
  @override
  void paint(Canvas canvas, Size s) {
    final p = Path();
    if (up) {
      p
        ..moveTo(0, s.height)
        ..lineTo(s.width / 2, 0)
        ..lineTo(s.width, s.height);
    } else {
      p
        ..moveTo(0, 0)
        ..lineTo(s.width / 2, s.height)
        ..lineTo(s.width, 0);
    }
    canvas.drawPath(p..close(), Paint()..color = color);
  }

  @override
  bool shouldRepaint(_ArrowPainter old) => old.up != up || old.color != color;
}

class _Bubble extends StatelessWidget {
  const _Bubble({
    required this.text,
    required this.index,
    required this.count,
    required this.help,
    required this.last,
    required this.onNext,
    required this.onSkip,
    required this.onSkipAll,
  });
  final String text;
  final int index;
  final int count;
  final bool help;
  final bool last;
  final VoidCallback? onNext;
  final VoidCallback onSkip;

  /// Automatic tours: no more tours anywhere.
  final VoidCallback? onSkipAll;

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    final small = TextButton.styleFrom(
      padding: const EdgeInsets.symmetric(horizontal: 8),
      minimumSize: const Size(0, 40),
      tapTargetSize: MaterialTapTargetSize.padded,
      foregroundColor: c.textMuted,
    );
    return Container(
      padding: const EdgeInsets.fromLTRB(18, 14, 12, 10),
      decoration: BoxDecoration(
        color: c.card,
        borderRadius: BorderRadius.circular(18),
        boxShadow: const [BoxShadow(color: Color(0x40000000), blurRadius: 24, offset: Offset(0, 8))],
      ),
      child: SingleChildScrollView(
        child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.start, children: [
          Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Expanded(child: Text(text, style: TextStyle(fontSize: 15.5, color: c.text, height: 1.4))),
            if (count > 1)
              Padding(
                padding: const EdgeInsets.only(left: 10, top: 2, right: 4),
                child: Text('${index + 1}/$count', style: TextStyle(color: c.textSubtle, fontSize: 13)),
              ),
          ]),
          const SizedBox(height: 6),
          Row(children: [
            // Automatic tours: a way to never see them again (the "?" stays).
            if (onSkipAll != null)
              Expanded(
                child: Align(
                  alignment: Alignment.centerLeft,
                  child: TextButton(
                    style: small,
                    onPressed: onSkipAll,
                    child: Text(tr.tutoSkipAll, maxLines: 2, style: const TextStyle(fontSize: 13.5)),
                  ),
                ),
              )
            else
              const Spacer(),
            const SizedBox(width: 4),
            if (count > 1 && !last) TextButton(style: small, onPressed: onSkip, child: Text(tr.tutoSkip)),
            const SizedBox(width: 4),
            AppButton(last ? tr.tutoGotIt : tr.tutoNext, size: ButtonSize.sm, onPressed: onNext),
          ]),
        ]),
      ),
    );
  }
}

class _ScrimPainter extends CustomPainter {
  _ScrimPainter({required this.hole, required this.radius, required this.ring, this.pulse});
  final Rect? hole;
  final double radius;
  final Color ring;

  /// Action bubble: a ring breathing around the element to tap (0..1).
  final double? pulse;

  @override
  void paint(Canvas canvas, Size size) {
    final all = Offset.zero & size;
    final scrim = Paint()..color = const Color(0xA6000000);
    if (hole == null) {
      canvas.drawRect(all, scrim);
      return;
    }
    final r = RRect.fromRectAndRadius(hole!, Radius.circular(radius));
    canvas.drawPath(
        Path()
          ..fillType = PathFillType.evenOdd
          ..addRect(all)
          ..addRRect(r),
        scrim);
    canvas.drawRRect(
        r,
        Paint()
          ..style = PaintingStyle.stroke
          ..strokeWidth = 2.5
          ..color = ring);
    if (pulse != null) {
      final grow = 3 + 5 * pulse!;
      canvas.drawRRect(
          r.inflate(grow),
          Paint()
            ..style = PaintingStyle.stroke
            ..strokeWidth = 2
            ..color = ring.withValues(alpha: 0.55 * (1 - pulse!)));
    }
  }

  @override
  bool shouldRepaint(_ScrimPainter old) => old.hole != hole || old.radius != radius || old.pulse != pulse || old.ring != ring;
}

/* ------------------------------- "?" button ------------------------------ */

/// The "?" of a page: explains every element of it.
class HelpButton extends ConsumerWidget {
  const HelpButton({super.key});
  @override
  Widget build(BuildContext context, WidgetRef ref) => CoachTarget(
        tip: Tip.help,
        circle: true,
        padding: 2,
        child: AppIconButton(
          icon: LucideIcons.circleQuestionMark,
          tooltip: tr.helpThisPage,
          onPressed: () {
            FocusScope.of(context).unfocus();
            if (!ref.read(coachProvider).showHelp(context)) showToast(tr.helpNothingHere);
          },
        ),
      );
}
