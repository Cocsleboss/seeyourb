// Starts the tutorial from Home, once Home is really on screen:
//   • new account, no contacts, came from nowhere → the intro pages (/welcome);
//   • new account that came from an invitation    → one short "welcome" sheet;
//   • intro seen and some contacts                 → the tour of Home.
// An account that already has contacts on its first launch here (a reinstall,
// another phone) is taken as knowing the app: nothing is shown.
import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:lucide_icons_flutter/lucide_icons.dart';

import '../../core/i18n.dart';
import '../../data/providers.dart';
import '../../ui/feedback.dart';
import '../../ui/kit.dart';
import '../home/home_screen.dart';
import 'coach.dart';
import 'onboarding_state.dart';

/// Elements of Home lit by the tour.
abstract final class HomeTourKeys {
  static final reconnect = GlobalKey(debugLabel: 'tour-reconnect');
  static final plan = GlobalKey(debugLabel: 'tour-plan');
  static final agenda = GlobalKey(debugLabel: 'tour-agenda');
  static final fab = GlobalKey(debugLabel: 'tour-fab');
}

class HomeOnboarding extends ConsumerStatefulWidget {
  const HomeOnboarding({super.key, required this.child});
  final Widget child;
  @override
  ConsumerState<HomeOnboarding> createState() => _HomeOnboardingState();
}

class _HomeOnboardingState extends ConsumerState<HomeOnboarding> {
  GoRouter? _router;
  bool _busy = false;
  Timer? _timer;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    final router = GoRouter.maybeOf(context);
    if (router != _router) {
      _router?.routerDelegate.removeListener(_schedule);
      _router = router?..routerDelegate.addListener(_schedule);
    }
    _schedule();
  }

  @override
  void dispose() {
    _router?.routerDelegate.removeListener(_schedule);
    _timer?.cancel();
    super.dispose();
  }

  /// Checked a little after things settle (data loaded, page transition over).
  void _schedule() {
    if (_busy || (_timer?.isActive ?? false)) return;
    _timer = Timer(const Duration(milliseconds: 600), () {
      if (mounted) _check();
    });
  }

  bool get _homeVisible {
    final route = ModalRoute.of(context);
    if (route != null && !route.isCurrent) return false;
    final path = _router?.state.uri.path;
    return path == null || path == '/';
  }

  Future<void> _check() async {
    if (_busy || !_homeVisible) return;
    final ob = ref.read(onboardingProvider);
    final contacts = ref.read(contactsProvider).value;
    if (!ob.loaded || contacts == null) return;
    final notifier = ref.read(onboardingProvider.notifier);

    if (ob.shows(Tip.intro)) {
      if (contacts.isNotEmpty) {
        notifier
          ..markDone(Tip.intro)
          ..markDone(Tip.home);
        return;
      }
      final planned = ref.read(plannedRdvProvider).value;
      if (planned == null) return;
      _busy = true;
      if (ob.viaInvite || planned.any((r) => !r.isOrganizer)) {
        notifier.markDone(Tip.intro);
        await _invitedWelcome();
      } else {
        await context.push('/welcome');
      }
      _busy = false;
      return;
    }

    if (ob.shows(Tip.home) && contacts.isNotEmpty) {
      _busy = true;
      notifier.markDone(Tip.home);
      ref.read(homeSectionProvider.notifier).set(HomeSection.agenda);
      await WidgetsBinding.instance.endOfFrame;
      if (mounted) {
        await showCoachTour(context, [
          CoachStep(target: HomeTourKeys.reconnect, title: tr.toReconnect, body: tr.tutoHomeReconnect),
          CoachStep(target: HomeTourKeys.plan, title: tr.tutoHomePlanTitle, body: tr.tutoHomePlan),
          CoachStep(target: HomeTourKeys.agenda, title: tr.nextRdvs, body: tr.tutoHomeAgenda),
          CoachStep(target: HomeTourKeys.fab, title: tr.newRdv, body: tr.tutoHomeFab),
        ]);
      }
      _busy = false;
    }
  }

  /// Arrived through an invitation: the event is done, now one word about SeeU.
  Future<void> _invitedWelcome() async {
    final go = await showAppSheet<String>(
      context,
      title: tr.tutoInvitedTitle,
      subtitle: tr.tutoInvitedBody,
      builder: (ctx) => Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        AppButton(tr.welcomeImport, icon: LucideIcons.bookUser, full: true, onPressed: () => Navigator.pop(ctx, '/contacts/import')),
        const SizedBox(height: 10),
        AppButton(tr.welcomeAddByHand,
            icon: LucideIcons.userPlus, variant: ButtonVariant.secondary, full: true, onPressed: () => Navigator.pop(ctx, '/contacts/new')),
        const SizedBox(height: 4),
        AppButton(tr.tutoLater, variant: ButtonVariant.ghost, full: true, onPressed: () => Navigator.pop(ctx)),
      ]),
    );
    if (go != null && mounted) await context.push(go);
  }

  @override
  Widget build(BuildContext context) {
    ref.listen(onboardingProvider, (_, _) => _schedule());
    ref.listen(contactsProvider, (_, _) => _schedule());
    ref.listen(plannedRdvProvider, (_, _) => _schedule());
    return widget.child;
  }
}
