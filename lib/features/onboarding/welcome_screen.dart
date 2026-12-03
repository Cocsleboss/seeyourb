// /welcome — 3 short pages for someone opening SeeU for the first time:
// the idea, how SeeU reminds you, then "start with your people" (import).
// "Passer" skips the whole tutorial; "Plus tard" only these pages.
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:lucide_icons_flutter/lucide_icons.dart';

import '../../core/i18n.dart';
import '../../core/theme.dart';
import '../../domain/dates.dart';
import '../../domain/models.dart';
import '../../ui/kit.dart';
import 'onboarding_state.dart';

class WelcomeScreen extends ConsumerStatefulWidget {
  const WelcomeScreen({super.key});
  @override
  ConsumerState<WelcomeScreen> createState() => _WelcomeScreenState();
}

class _WelcomeScreenState extends ConsumerState<WelcomeScreen> {
  static const _count = 3;
  final _pages = PageController();
  int _page = 0;

  @override
  void initState() {
    super.initState();
    // Seen once is enough: never shown again on its own, whatever the way out.
    Future.microtask(() => ref.read(onboardingProvider.notifier).markDone(Tip.intro));
  }

  @override
  void dispose() {
    _pages.dispose();
    super.dispose();
  }

  void _leave([String? then]) {
    if (then != null) {
      context.pushReplacement(then);
    } else if (context.canPop()) {
      context.pop();
    } else {
      context.go('/');
    }
  }

  void _skipAll() {
    ref.read(onboardingProvider.notifier).skipAll();
    _leave();
  }

  void _next() => _pages.nextPage(duration: const Duration(milliseconds: 280), curve: Curves.easeOutCubic);

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    final last = _page == _count - 1;
    return Scaffold(
      backgroundColor: c.background,
      body: SafeArea(
        child: Column(children: [
          SizedBox(
            height: 52,
            child: Align(
              alignment: Alignment.centerRight,
              child: AnimatedOpacity(
                opacity: last ? 0 : 1,
                duration: const Duration(milliseconds: 150),
                child: TextButton(
                  onPressed: last ? null : _skipAll,
                  child: Text(tr.tutoSkip, style: TextStyle(color: c.textMuted, fontSize: 16, fontWeight: FontWeight.w600)),
                ),
              ),
            ),
          ),
          Expanded(
            child: PageView(
              controller: _pages,
              onPageChanged: (i) => setState(() => _page = i),
              children: [
                _Page(illustration: const _FrequencyIllustration(), title: tr.welcome1Title, body: tr.welcome1Body),
                _Page(illustration: const _ReminderIllustration(), title: tr.welcome2Title, body: tr.welcome2Body),
                _Page(illustration: const _BigIcon(LucideIcons.bookUser), title: tr.welcome3Title, body: tr.welcome3Body),
              ],
            ),
          ),
          Row(mainAxisAlignment: MainAxisAlignment.center, children: [
            for (var i = 0; i < _count; i++)
              AnimatedContainer(
                duration: const Duration(milliseconds: 200),
                margin: const EdgeInsets.symmetric(horizontal: 4),
                width: i == _page ? 22 : 8,
                height: 8,
                decoration: BoxDecoration(
                  color: i == _page ? Palette.brand600 : c.border,
                  borderRadius: BorderRadius.circular(99),
                ),
              ),
          ]),
          Padding(
            padding: const EdgeInsets.fromLTRB(20, 20, 20, 12),
            child: AnimatedSize(
              duration: const Duration(milliseconds: 200),
              alignment: Alignment.topCenter,
              child: last
                  ? Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
                      AppButton(tr.welcomeImport,
                          icon: LucideIcons.bookUser, size: ButtonSize.lg, full: true, onPressed: () => _leave('/contacts/import')),
                      const SizedBox(height: 10),
                      AppButton(tr.welcomeAddByHand,
                          icon: LucideIcons.userPlus, variant: ButtonVariant.secondary, full: true, onPressed: () => _leave('/contacts/new')),
                      const SizedBox(height: 4),
                      AppButton(tr.tutoLater, variant: ButtonVariant.ghost, full: true, onPressed: _leave),
                    ])
                  : AppButton(tr.tutoNext, size: ButtonSize.lg, full: true, onPressed: _next),
            ),
          ),
        ]),
      ),
    );
  }
}

class _Page extends StatelessWidget {
  const _Page({required this.illustration, required this.title, required this.body});
  final Widget illustration;
  final String title;
  final String body;

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    return LayoutBuilder(
      builder: (context, box) => SingleChildScrollView(
        padding: const EdgeInsets.symmetric(horizontal: 28),
        child: ConstrainedBox(
          constraints: BoxConstraints(minHeight: box.maxHeight),
          child: Column(mainAxisAlignment: MainAxisAlignment.center, children: [
            ConstrainedBox(constraints: const BoxConstraints(maxWidth: 360), child: illustration),
            const SizedBox(height: 32),
            Text(title,
                textAlign: TextAlign.center,
                style: TextStyle(fontSize: 26, fontWeight: FontWeight.w800, color: c.text, height: 1.2)),
            const SizedBox(height: 12),
            Text(body, textAlign: TextAlign.center, style: TextStyle(fontSize: 16.5, color: c.textMuted, height: 1.45)),
          ]),
        ),
      ),
    );
  }
}

class _BigIcon extends StatelessWidget {
  const _BigIcon(this.icon);
  final IconData icon;
  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    return Container(
      width: 132,
      height: 132,
      decoration: BoxDecoration(color: c.brandSoft, shape: BoxShape.circle),
      child: Icon(icon, size: 60, color: c.brandText),
    );
  }
}

/// Three people, each with their own rhythm.
class _FrequencyIllustration extends StatelessWidget {
  const _FrequencyIllustration();
  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    final people = [
      ('Marie', frequencyLabel(1, FrequencyUnit.weeks), Tone.brand),
      ('Paul', frequencyLabel(1, FrequencyUnit.months), Tone.violet),
      ('Mamie', frequencyLabel(2, FrequencyUnit.weeks), Tone.pink),
    ];
    return IgnorePointer(
      child: RowsCard(children: [
        for (final (name, freq, tone) in people)
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
            child: Row(children: [
              Avatar(name: name, size: 40),
              const SizedBox(width: 12),
              Expanded(child: Text(name, style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600, color: c.text))),
              Pill(freq, tone: tone, icon: LucideIcons.repeat),
            ]),
          ),
      ]),
    );
  }
}

/// A "time to see them" row, with its two answers.
class _ReminderIllustration extends StatelessWidget {
  const _ReminderIllustration();
  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    return IgnorePointer(
      child: AppCard(
        child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
          Row(children: [
            const Avatar(name: 'Marie', size: 44),
            const SizedBox(width: 12),
            Expanded(child: Text('Marie', style: TextStyle(fontSize: 17, fontWeight: FontWeight.w600, color: c.text))),
            Pill(tr.welcomeDueToday, tone: Tone.amber, dot: true),
          ]),
          const SizedBox(height: 14),
          Row(children: [
            Expanded(child: AppButton(tr.plan, icon: LucideIcons.calendarPlus, size: ButtonSize.sm, full: true, onPressed: () {})),
            const SizedBox(width: 8),
            Expanded(
              child: AppButton(tr.seen,
                  icon: LucideIcons.check, size: ButtonSize.sm, variant: ButtonVariant.secondary, full: true, onPressed: () {}),
            ),
          ]),
        ]),
      ),
    );
  }
}
