// Starts the tutorial from Home, once Home is really on screen:
//   • new account, no contacts, came from nowhere → the intro pages (/welcome);
//   • new account that came from an invitation    → one short "welcome" sheet.
// An existing account (older than existingAccountAge, or that already has
// contacts on its first launch here: a reinstall, another phone) gets no
// tutorial at all: no intro, no automatic bubbles (the "?" still explains).
// Once the intro is over (or already seen), Home asks for the approximate
// location, once per launch: partner places and ads around the user, nearby
// places first in the place search.
import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:lucide_icons_flutter/lucide_icons.dart';

import '../../core/i18n.dart';
import '../../data/providers.dart';
import '../../maps/maps.dart';
import '../../ui/feedback.dart';
import '../../ui/kit.dart';
import 'onboarding_state.dart';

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
  bool _askedLocation = false;

  /// The location prompt, never over the intro; then every ad uses the position.
  void _maybeAskLocation() {
    final ob = ref.read(onboardingProvider);
    if (_askedLocation || !mounted || !ob.loaded || ob.shows(Tip.intro) || !_homeVisible) return;
    _askedLocation = true;
    ref.read(devicePositionProvider.future).then((p) {
      if (p != null && mounted) ref.invalidate(quietPositionProvider);
    }).catchError((_) {});
  }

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
    WidgetsBinding.instance.addPostFrameCallback((_) => _maybeAskLocation());
    if (_busy || (_timer?.isActive ?? false)) return;
    if (!ref.read(onboardingProvider).shows(Tip.intro) && ref.read(onboardingProvider).loaded) return;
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
    if (!ob.loaded || !ob.shows(Tip.intro) || contacts == null) return;
    final notifier = ref.read(onboardingProvider.notifier);

    if (contacts.isNotEmpty) return notifier.skipAll();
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
