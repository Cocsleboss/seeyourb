// What the tutorial already explained, per account, on this phone.
//
// Two ways in:
//   • "discovery" (opened the app from nowhere): 3 intro pages (/welcome),
//     then Home;
//   • "invited" (signed up from an event invitation link): the event first,
//     then one short sheet presenting SeeU when Home is reached.
// After that, nothing is explained up front: each element of the app explains
// itself in one bubble the first time it's on screen (see coach.dart, tips.dart),
// and the "?" of every page explains the whole page again.
// "Passer" on the intro pages stops the automatic bubbles ("?" still works);
// Settings → "Revoir le tutoriel" starts over.
// The tutorial is for new accounts only: an account opened on this phone for
// the first time that is older than [existingAccountAge] (or already has
// contacts, see home_onboarding.dart) gets no intro and no automatic bubbles.
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../../data/providers.dart';
import 'tips.dart';

export 'tips.dart' show Tip;

class OnboardingState {
  const OnboardingState({this.loaded = false, this.done = const {}, this.viaInvite = false, this.skipped = false});

  /// false until read from the phone: nothing is shown before.
  final bool loaded;
  final Set<Tip> done;

  /// This account arrived through an event invitation link.
  final bool viaInvite;

  /// "Passer" on the intro pages: no automatic bubbles any more.
  final bool skipped;

  bool shows(Tip t) => loaded && !done.contains(t);

  /// Bubbles may show up on their own: the intro is behind (or the account
  /// came from an invitation, where the event goes first).
  bool get autoTips => loaded && !skipped && (done.contains(Tip.intro) || viaInvite);

  OnboardingState copyWith({Set<Tip>? done, bool? viaInvite, bool? skipped}) => OnboardingState(
        loaded: loaded,
        done: done ?? this.done,
        viaInvite: viaInvite ?? this.viaInvite,
        skipped: skipped ?? this.skipped,
      );
}

/// Older than this when first opened on a phone: an existing account, no tutorial.
const existingAccountAge = Duration(hours: 48);

/// An account created more than [existingAccountAge] ago (false when unknown).
bool isExistingAccount(DateTime? created, {DateTime? now}) =>
    created != null && (now ?? DateTime.now()).difference(created) > existingAccountAge;

final onboardingProvider = NotifierProvider<OnboardingNotifier, OnboardingState>(OnboardingNotifier.new);

class OnboardingNotifier extends Notifier<OnboardingState> {
  String? _uid;

  // v2: the bubbles of the reworked tutorial (v1 had a few tours and tips).
  String get _doneKey => 'onboarding2.$_uid.done';
  String get _inviteKey => 'onboarding2.$_uid.invite';
  String get _skippedKey => 'onboarding2.$_uid.skipped';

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
      // The intro seen with the first tutorial counts.
      if (p.getStringList('onboarding.$uid.done')?.contains('intro') ?? false) done.add(Tip.intro);
      // First time this account opens on this phone, and it isn't new: no tutorial.
      if (!p.containsKey(_doneKey) && done.isEmpty && isExistingAccount(ref.read(sessionProvider).accountCreatedAt)) {
        state = const OnboardingState(loaded: true, done: {Tip.intro}, skipped: true);
        _save();
        return;
      }
      state = OnboardingState(
        loaded: true,
        done: {...state.done, ...done},
        viaInvite: state.viaInvite || (p.getBool(_inviteKey) ?? p.getBool('onboarding.$uid.invite') ?? false),
        skipped: p.getBool(_skippedKey) ?? false,
      );
    } catch (_) {
      // Storage unavailable: show nothing rather than repeat it every launch.
      state = const OnboardingState(loaded: true, done: {Tip.intro}, skipped: true);
    }
  }

  void _save() {
    final uid = _uid;
    if (uid == null) return;
    final s = state;
    SharedPreferences.getInstance().then((p) async {
      await p.setStringList('onboarding2.$uid.done', [for (final t in s.done) t.name]);
      await p.setBool('onboarding2.$uid.invite', s.viaInvite);
      await p.setBool('onboarding2.$uid.skipped', s.skipped);
    }).catchError((_) {});
  }

  void markDone(Tip t) {
    if (state.done.contains(t)) return;
    state = state.copyWith(done: {...state.done, t});
    _save();
  }

  /// "Passer" on the intro pages, or an existing account: no more bubbles on
  /// their own.
  void skipAll() {
    state = state.copyWith(done: {...state.done, Tip.intro}, skipped: true);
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
    state = state.copyWith(viaInvite: true);
    _save();
  }
}
