// Coach marks: the screen dims, one element is lit, a bubble explains it.
// "Suivant" (or a tap anywhere) goes on, "Passer" / back ends the tour.
// Elements not on screen (their key has no widget) are left out.
import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:lucide_icons_flutter/lucide_icons.dart';

import '../../core/i18n.dart';
import '../../core/theme.dart';
import '../../ui/kit.dart';

class CoachStep {
  const CoachStep({required this.target, required this.title, required this.body});
  final GlobalKey target;
  final String title;
  final String body;
}

/// Shows the steps one by one. Returns false if the tour was skipped.
Future<bool> showCoachTour(BuildContext context, List<CoachStep> steps) async {
  final shown = steps.where((s) => s.target.currentContext != null).toList();
  if (shown.isEmpty) return true;
  final done = await Navigator.of(context, rootNavigator: true).push<bool>(PageRouteBuilder(
    opaque: false,
    fullscreenDialog: true,
    transitionDuration: const Duration(milliseconds: 220),
    reverseTransitionDuration: const Duration(milliseconds: 180),
    pageBuilder: (_, _, _) => CoachTour(steps: shown),
    transitionsBuilder: (_, a, _, child) => FadeTransition(opacity: a, child: child),
  ));
  return done ?? false;
}

class CoachTour extends StatefulWidget {
  const CoachTour({super.key, required this.steps});
  final List<CoachStep> steps;
  @override
  State<CoachTour> createState() => _CoachTourState();
}

class _CoachTourState extends State<CoachTour> {
  int _index = 0;
  Rect? _hole;
  bool _moving = true;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) => _focus(0));
  }

  Future<void> _focus(int i) async {
    if (!mounted) return;
    if (i >= widget.steps.length) return _close(true);
    setState(() {
      _index = i;
      _moving = true;
    });
    final ctx = widget.steps[i].target.currentContext;
    if (ctx == null || !ctx.mounted) return _focus(i + 1);
    try {
      await Scrollable.ensureVisible(ctx, alignment: 0.25, duration: const Duration(milliseconds: 300), curve: Curves.easeOutCubic);
    } catch (_) {}
    await WidgetsBinding.instance.endOfFrame;
    if (!mounted) return;
    final box = ctx.mounted ? ctx.findRenderObject() : null;
    if (box is! RenderBox || !box.attached || !box.hasSize) return _focus(i + 1);
    final overlay = context.findRenderObject() as RenderBox?;
    final origin = overlay == null ? box.localToGlobal(Offset.zero) : box.localToGlobal(Offset.zero, ancestor: overlay);
    setState(() {
      _hole = (origin & box.size).inflate(4);
      _moving = false;
    });
  }

  void _next() {
    if (_moving) return;
    _focus(_index + 1);
  }

  void _close(bool finished) {
    if (mounted) Navigator.of(context).pop(finished);
  }

  @override
  Widget build(BuildContext context) {
    final size = MediaQuery.sizeOf(context);
    final pad = MediaQuery.paddingOf(context);
    final hole = _hole;
    final step = widget.steps[_index];
    final last = _index == widget.steps.length - 1;

    // Bubble under the lit element if it fits, else above, else at the bottom.
    const bubbleH = 190.0;
    final width = math.min(size.width - 32, 420.0);
    double? top;
    double? bottom;
    if (hole != null) {
      if (size.height - pad.bottom - hole.bottom >= bubbleH + 12) {
        top = hole.bottom + 12;
      } else if (hole.top - pad.top >= bubbleH + 12) {
        bottom = size.height - hole.top + 12;
      } else {
        bottom = pad.bottom + 16;
      }
    }

    return PopScope(
      canPop: true,
      child: Material(
        type: MaterialType.transparency,
        child: Stack(children: [
          Positioned.fill(
            child: GestureDetector(
              behavior: HitTestBehavior.opaque,
              onTap: _next,
              child: hole == null
                  ? CustomPaint(painter: _ScrimPainter(null, Palette.brand500))
                  : TweenAnimationBuilder<Rect?>(
                      tween: RectTween(end: hole),
                      duration: const Duration(milliseconds: 260),
                      curve: Curves.easeOutCubic,
                      builder: (_, r, _) => CustomPaint(painter: _ScrimPainter(r, Palette.brand500)),
                    ),
            ),
          ),
          if (hole != null)
            Positioned(
              left: (size.width - width) / 2,
              width: width,
              top: top,
              bottom: bottom,
              child: AnimatedOpacity(
                opacity: _moving ? 0 : 1,
                duration: const Duration(milliseconds: 160),
                child: _Bubble(
                  step: step,
                  index: _index,
                  count: widget.steps.length,
                  last: last,
                  onNext: _next,
                  onSkip: () => _close(false),
                ),
              ),
            ),
        ]),
      ),
    );
  }
}

class _Bubble extends StatelessWidget {
  const _Bubble({required this.step, required this.index, required this.count, required this.last, required this.onNext, required this.onSkip});
  final CoachStep step;
  final int index;
  final int count;
  final bool last;
  final VoidCallback onNext;
  final VoidCallback onSkip;

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    return Container(
      padding: const EdgeInsets.fromLTRB(18, 16, 14, 12),
      decoration: BoxDecoration(
        color: c.card,
        borderRadius: BorderRadius.circular(20),
        boxShadow: const [BoxShadow(color: Color(0x40000000), blurRadius: 24, offset: Offset(0, 8))],
      ),
      child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.start, children: [
        Row(children: [
          Icon(LucideIcons.sparkles, size: 18, color: c.brandText),
          const SizedBox(width: 8),
          Expanded(child: Text(step.title, style: TextStyle(fontSize: 17, fontWeight: FontWeight.w700, color: c.text))),
        ]),
        const SizedBox(height: 6),
        Text(step.body, style: TextStyle(fontSize: 15, color: c.textMuted, height: 1.4)),
        const SizedBox(height: 10),
        Row(children: [
          if (!last)
            TextButton(onPressed: onSkip, child: Text(tr.tutoSkip, style: TextStyle(color: c.textMuted))),
          const Spacer(),
          if (count > 1)
            Padding(
              padding: const EdgeInsets.only(right: 10),
              child: Text('${index + 1}/$count', style: TextStyle(color: c.textSubtle, fontSize: 13)),
            ),
          AppButton(last ? tr.tutoGotIt : tr.tutoNext, size: ButtonSize.sm, onPressed: onNext),
        ]),
      ]),
    );
  }
}

class _ScrimPainter extends CustomPainter {
  _ScrimPainter(this.hole, this.ring);
  final Rect? hole;
  final Color ring;

  @override
  void paint(Canvas canvas, Size size) {
    final all = Offset.zero & size;
    final scrim = Paint()..color = const Color(0xA6000000);
    if (hole == null) {
      canvas.drawRect(all, scrim);
      return;
    }
    final r = RRect.fromRectAndRadius(hole!, const Radius.circular(18));
    canvas.drawPath(Path()
      ..fillType = PathFillType.evenOdd
      ..addRect(all)
      ..addRRect(r), scrim);
    canvas.drawRRect(r, Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 2.5
      ..color = ring);
  }

  @override
  bool shouldRepaint(_ScrimPainter old) => old.hole != hole || old.ring != ring;
}
