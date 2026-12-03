// What the tutorial already showed on this phone, per account.
//
// Two ways in:
//   • "discovery" (opened the app from nowhere): 3 intro pages (/welcome), the
//     contact import with tips, then a short tour of Home once there are contacts;
//   • "invited" (signed up from an event invitation link): the event first
//     (tips on the invitation and a tour of the event page), then one short
//     sheet presenting SeeU when Home is reached.
// Each step is shown once and can be skipped; "Passer le tutoriel" skips them
// all; Settings → "Revoir le tutoriel" shows them again.
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../../data/providers.dart';

enum Tip {
  /// The 3 intro pages, or the "invited" welcome sheet.
  intro,

  /// Coach marks on Home.
  home,

  /// Tip on top of the first new rendezvous form.
  rdvForm,

  /// Coach marks on an event I'm invited to.
  guestEvent,

  /// Tips in the contact import (choosing people, then their frequency).
  importPick,
  importReview,
}

class OnboardingState {
  const OnboardingState({this.loaded = false, this.done = const {}, this.viaInvite = false});

  /// false until read from the phone: nothing is shown before.
  final bool loaded;
  final Set<Tip> done;

  /// This account arrived through an event invitation link.
  final bool viaInvite;

  bool shows(Tip t) => loaded && !done.contains(t);
}

final onboardingProvider = NotifierProvider<OnboardingNotifier, OnboardingState>(OnboardingNotifier.new);

class OnboardingNotifier extends Notifier<OnboardingState> {
  String? _uid;

  String get _doneKey => 'onboarding.$_uid.done';
  String get _inviteKey => 'onboarding.$_uid.invite';

  @override
  OnboardingState build() {
    _uid = ref.watch(userIdProvider);
    if (_uid != null) _load();
    return const OnboardingState();
  }

  Future<void> _load() async {
    final uid = _uid;
    try {
      final p = await SharedPreferences.getInstance();
      if (uid != _uid) return;
      final done = (p.getStringList(_doneKey) ?? const []).map((n) => Tip.values.where((t) => t.name == n).firstOrNull).nonNulls.toSet();
      state = OnboardingState(loaded: true, done: {...state.done, ...done}, viaInvite: state.viaInvite || (p.getBool(_inviteKey) ?? false));
    } catch (_) {
      // Storage unavailable: show nothing rather than repeat it every launch.
      state = OnboardingState(loaded: true, done: Tip.values.toSet());
    }
  }

  void _save() {
    final uid = _uid;
    if (uid == null) return;
    final s = state;
    SharedPreferences.getInstance().then((p) async {
      await p.setStringList('onboarding.$uid.done', [for (final t in s.done) t.name]);
      await p.setBool('onboarding.$uid.invite', s.viaInvite);
    }).catchError((_) {});
  }

  void markDone(Tip t) {
    if (state.done.contains(t)) return;
    state = OnboardingState(loaded: state.loaded, done: {...state.done, t}, viaInvite: state.viaInvite);
    _save();
  }

  /// "Passer le tutoriel": nothing more is shown.
  void skipAll() {
    state = OnboardingState(loaded: state.loaded, done: Tip.values.toSet(), viaInvite: state.viaInvite);
    _save();
  }

  /// Settings → "Revoir le tutoriel".
  void replay() {
    state = const OnboardingState(loaded: true);
    _save();
  }

  /// Opened an invitation link before seeing the intro.
  void arrivedByInvite() {
    if (state.viaInvite || !state.shows(Tip.intro)) return;
    state = OnboardingState(loaded: state.loaded, done: state.done, viaInvite: true);
    _save();
  }
}
