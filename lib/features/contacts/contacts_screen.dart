// Contacts tab — one list of people: my contacts (private cards) and my SeeU friends.
// A contact linked to a friend shows a SeeU badge; a friend without a card shows up
// in "Amis SeeU sans fiche" until it is associated or created.
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:lucide_icons_flutter/lucide_icons.dart';

import '../../ads/ads.dart';
import '../../core/theme.dart';
import '../../data/providers.dart';
import '../../domain/models.dart';
import '../../domain/selectors.dart';
import '../../domain/text.dart';
import '../../ui/feedback.dart';
import '../../ui/forms.dart';
import '../../ui/kit.dart';
import '../../ui/rows.dart';
import '../../ui/scaffold.dart';
import '../friends/add_friend_sheet.dart';
import '../friends/friend_sheets.dart';
import '../friends/quick_contact_row.dart';
import '../onboarding/coach.dart';
import '../../core/i18n.dart';

enum _Sort { due, name }

class ContactsScreen extends ConsumerStatefulWidget {
  const ContactsScreen({super.key, this.friendQuery});

  /// From a shared link "Ajoute-moi sur SeeU": opens the add-friend sheet prefilled.
  final String? friendQuery;

  @override
  ConsumerState<ContactsScreen> createState() => _ContactsScreenState();
}

class _ContactsScreenState extends ConsumerState<ContactsScreen> {
  final _q = TextEditingController();
  String? _category;
  _Sort _sort = _Sort.due;
  String? _busy;

  /// Ads of the list, kept when it's sorted differently.
  final _adKeys = [for (var i = 0; i < 3; i++) GlobalKey()];

  @override
  void initState() {
    super.initState();
    _openFromLink(widget.friendQuery);
  }

  @override
  void didUpdateWidget(ContactsScreen old) {
    super.didUpdateWidget(old);
    if (widget.friendQuery != old.friendQuery) _openFromLink(widget.friendQuery);
  }

  void _openFromLink(String? q) {
    if (q == null || q.isEmpty) return;
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted) showAddFriendSheet(context, initialQuery: q);
    });
  }

  @override
  void dispose() {
    _q.dispose();
    super.dispose();
  }

  Future<void> _respond(Friend f, bool accept) async {
    setState(() => _busy = f.friendshipId);
    final ok = await guard(() async {
      await ref.read(apiProvider).respondFriendRequest(f.friendshipId, accept);
      return true;
    }, success: accept ? tr.nowFriendsWith(f.displayName) : tr.requestDeclined);
    if (!mounted) return;
    setState(() => _busy = null);
    if (ok == null) return;
    refreshData(ref);
    if (accept) await offerLinkAfterAccept(context, f.userId);
  }

  Future<void> _cancel(Friend f) async {
    setState(() => _busy = f.friendshipId);
    final ok = await guard(() async {
      await ref.read(apiProvider).removeFriend(f.friendshipId);
      return true;
    }, success: tr.requestCancelled);
    if (!mounted) return;
    setState(() => _busy = null);
    if (ok != null) refreshData(ref);
  }

  @override
  Widget build(BuildContext context) {
    final contacts = ref.watch(contactsProvider);
    return AppScaffold(
      title: tr.contactsTitle,
      actions: [
        CoachTarget(
          tip: Tip.contactsImport,
          circle: true,
          padding: 2,
          child: AppIconButton(icon: LucideIcons.bookUser, tooltip: tr.importContacts, onPressed: () => context.push('/contacts/import')),
        ),
      ],
      body: AsyncBody(
        value: contacts,
        onRetry: () => ref.invalidate(contactsProvider),
        builder: _content,
      ),
    );
  }

  Widget _content(List<Contact> all) {
    final c = context.colors;
    final friends = ref.watch(friendsProvider).value ?? const <Friend>[];
    final received = friends.where((f) => !f.accepted && f.incoming).toList();
    final sent = friends.where((f) => !f.accepted && !f.incoming).toList();
    final unlinked = friends.where((f) => f.accepted && linkedContactOf(all, f.userId) == null).toList()
      ..sort((a, b) => compareNames(a.displayName, b.displayName));
    final friendByUser = {for (final f in friends.where((f) => f.accepted)) f.userId: f};

    final categories = usedCategories(all);
    final filtered = all.where((x) => (_category == null || x.categories.contains(_category)) && contactMatches(x, _q.text)).toList();
    final unlinkedShown = _category != null ? const <Friend>[] : unlinked.where((f) => matchesAny([f.displayName, f.username], _q.text)).toList();
    final overdue = overdueCount(all);
    final nothingAtAll = all.isEmpty && friends.isEmpty;

    Widget row(Contact x) => ContactRow(contact: x, friend: x.linkedUserId == null ? null : friendByUser[x.linkedUserId]);
    // SeeU friends without a card also stay in the list (to open them, or remove the friendship).
    Widget friendRow(Friend f) => _PersonRow(
          userId: f.userId,
          name: f.displayName,
          subtitle: '${handle(f.username)} · ${tr.friendNoCard}',
          onTap: () => showFriendSheet(context, f),
        );

    // No ads while looking for someone: the list changes at each letter.
    final ads = _q.text.trim().isEmpty && _category == null
        ? CardsWithAds(AdPlacement.contacts, max: _adKeys.length, adKeys: _adKeys)
        : CardsWithAds(AdPlacement.contacts, max: 0);
    final sections = <Widget>[];
    if (filtered.isEmpty && unlinkedShown.isEmpty && !nothingAtAll && all.isNotEmpty) {
      sections.add(EmptyState(icon: LucideIcons.searchX, title: tr.noResults, message: tr.tryAnotherSearch));
    } else if (_sort == _Sort.name) {
      final sorted = <(String, Widget)>[
        for (final x in filtered) (x.name, row(x)),
        for (final f in unlinkedShown) (f.displayName, friendRow(f)),
      ]..sort((a, b) => compareNames(a.$1, b.$1));
      if (sorted.isNotEmpty) {
        sections
          ..add(const SizedBox(height: 14))
          ..addAll(ads.cards([for (final x in sorted) x.$2]));
      }
    } else {
      final g = groupByDue(filtered);
      for (final (title, list) in [(tr.groupOverdue, g.overdue), (tr.groupThisWeek, g.thisWeek), (tr.groupUpToDate, g.upToDate)]) {
        if (list.isEmpty) continue;
        sections
          ..add(SectionTitle(title, count: list.length, padding: const EdgeInsets.only(top: 18, bottom: 8)))
          ..addAll(ads.cards([for (final x in list) row(x)]));
      }
      if (unlinkedShown.isNotEmpty) {
        sections
          ..add(SectionTitle(tr.groupFriendsNoCard, count: unlinkedShown.length, padding: const EdgeInsets.only(top: 18, bottom: 8)))
          ..addAll(ads.cards([for (final f in unlinkedShown) friendRow(f)]));
      }
    }
    if (ads.max > 0) sections.addAll(ads.end());

    return RefreshIndicator(
      onRefresh: () async {
        refreshData(ref);
        await ref.read(contactsProvider.future);
      },
      child: ListView(
        padding: const EdgeInsets.only(bottom: 32, top: 0), // (the add row has its own, for its (?))
        children: [
          // Add people
          Padding(
            // (the (?) reaches the screen edge; the buttons keep 16 on each side)
            padding: EdgeInsets.zero,
            // Side by side; icon above the label so the full wording fits.
            // The (?) sits on the corner, inside the Stack (taps outside a
            // Stack's bounds are lost), with a 44 pt touch area.
            child: Stack(children: [
              Padding(
                padding: const EdgeInsets.fromLTRB(16, 16, 16, 0),
                child: IntrinsicHeight(
                  child: Row(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
                    Expanded(
                      child: CoachTarget(
                        tip: Tip.contactsFriend,
                        radius: 16,
                        padding: 4,
                        child: _AddButton(icon: LucideIcons.userSearch, label: tr.addSeeuFriend, primary: true, onTap: () => showAddFriendSheet(context)),
                      ),
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      child: CoachTarget(
                        tip: Tip.contactsCreate,
                        radius: 16,
                        padding: 4,
                        child: _AddButton(icon: LucideIcons.userPlus, label: tr.addContact, onTap: () => context.push('/contacts/new')),
                      ),
                    ),
                  ]),
                ),
              ),
              // (?) SeeU friend vs contact
              Positioned(
                right: 0,
                top: 0,
                child: Semantics(
                  button: true,
                  label: tr.friendVsContactTitle,
                  child: GestureDetector(
                    behavior: HitTestBehavior.opaque,
                    onTap: () => showFriendVsContactHelp(context),
                    child: SizedBox(
                      width: 44,
                      height: 44,
                      child: Center(
                        child: Container(
                          padding: const EdgeInsets.all(4),
                          decoration: BoxDecoration(color: c.card, shape: BoxShape.circle, border: Border.all(color: c.border)),
                          child: Icon(LucideIcons.circleQuestionMark, size: 18, color: c.brandText),
                        ),
                      ),
                    ),
                  ),
                ),
              ),
            ]),
          ),

          // SeeU friends without a contact card: link to a card, or create one
          if (unlinkedShown.isNotEmpty)
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 16),
              child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
                SectionTitle(tr.friendsToAssociate, count: unlinkedShown.length),
                Text(tr.friendsToAssociateHelp, style: TextStyle(color: c.textMuted, fontSize: 13.5, height: 1.35)),
                const SizedBox(height: 10),
                CoachTarget(
                  tip: Tip.contactsUnlinked,
                  action: true,
                  radius: Radii.card,
                  padding: 3,
                  child: RowsCard(children: [for (final f in unlinkedShown) FriendToContactCard(key: ValueKey(f.userId), friend: f)]),
                ),
              ]),
            ),

          // Social activity waiting for me
          if (received.isNotEmpty || sent.isNotEmpty)
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 16),
              child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
                if (received.isNotEmpty) ...[
                  SectionTitle(tr.friendRequestsReceived),
                  CoachTarget(tip: Tip.contactsRequest, action: true, radius: Radii.card, padding: 3, child: RowsCard(children: [
                    for (final f in received)
                      _PersonRow(
                        userId: f.userId,
                        name: f.displayName,
                        subtitle: '${handle(f.username)} · ${tr.sentYouARequest}',
                        // Small screens: ✕ / ✓ only, so the name and @ stay readable.
                        trailing: Builder(builder: (context) {
                          final compact = MediaQuery.sizeOf(context).width < 420;
                          return Row(mainAxisSize: MainAxisSize.min, children: [
                            Tooltip(
                              message: tr.rsvpDecline,
                              child: AppButton(compact ? '' : tr.rsvpDecline,
                                  icon: compact ? LucideIcons.x : null,
                                  variant: ButtonVariant.secondary,
                                  size: ButtonSize.sm,
                                  onPressed: _busy == null ? () => _respond(f, false) : null),
                            ),
                            const SizedBox(width: 6),
                            Tooltip(
                              message: tr.rsvpAccept,
                              child: AppButton(compact ? '' : tr.rsvpAccept,
                                  icon: compact ? LucideIcons.check : null,
                                  size: ButtonSize.sm,
                                  loading: _busy == f.friendshipId,
                                  onPressed: _busy == null ? () => _respond(f, true) : null),
                            ),
                          ]);
                        }),
                      ),
                  ])),
                ],
                if (sent.isNotEmpty) ...[
                  SectionTitle(tr.friendRequestsSent),
                  RowsCard(children: [
                    for (final f in sent)
                      _PersonRow(
                        userId: f.userId,
                        name: f.displayName,
                        subtitle: '${handle(f.username)} · ${tr.waitingForAnswer}',
                        trailing: AppButton(tr.cancel,
                            variant: ButtonVariant.secondary,
                            size: ButtonSize.sm,
                            loading: _busy == f.friendshipId,
                            onPressed: _busy == null ? () => _cancel(f) : null),
                      ),
                  ]),
                ],
              ]),
            ),

          if (nothingAtAll)
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 16),
              child: EmptyState(
                icon: LucideIcons.users,
                title: tr.noContactsTitle,
                message:
                    tr.noContactsMessage,
                actions: [
                  AppButton(tr.importFromPhone,
                      icon: LucideIcons.bookUser, variant: ButtonVariant.secondary, onPressed: () => context.push('/contacts/import')),
                ],
              ),
            )
          else ...[
            const SizedBox(height: 16),
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 16),
              child: SearchField(controller: _q, hint: tr.contactsSearchHint, onChanged: (_) => setState(() {})),
            ),
            const SizedBox(height: 12),
            if (categories.isNotEmpty)
              ChipRow(children: [
                AppChip(tr.filterAll, selected: _category == null, onTap: () => setState(() => _category = null)),
                for (final cat in categories)
                  AppChip(cat, selected: _category == cat, onTap: () => setState(() => _category = _category == cat ? null : cat)),
              ]),
            Padding(
              padding: const EdgeInsets.fromLTRB(16, 14, 16, 0),
              child: Row(children: [
                Expanded(
                  child: Text.rich(
                    TextSpan(children: [
                      TextSpan(text: tr.nContacts(all.length)),
                      if (friendByUser.isNotEmpty) TextSpan(text: ' · ${tr.nFriends(friendByUser.length)}'),
                      if (overdue > 0) ...[
                        const TextSpan(text: ' · '),
                        TextSpan(text: tr.nOverdue(overdue), style: TextStyle(color: c.tone(Tone.red).text, fontWeight: FontWeight.w600)),
                      ],
                    ]),
                    style: TextStyle(color: c.textMuted, fontSize: 14.5),
                  ),
                ),
                CoachTarget(
                  tip: Tip.contactsSort,
                  child: SizedBox(
                  width: 170,
                  child: SegmentedControl<_Sort>(
                    options: [(_Sort.due, tr.sortDue), (_Sort.name, tr.sortName)],
                    value: _sort,
                    onChanged: (s) => setState(() => _sort = s),
                  ),
                )),
              ]),
            ),
            Padding(padding: const EdgeInsets.fromLTRB(16, 4, 16, 0), child: Column(children: sections)),
          ],
        ],
      ),
    );
  }
}

class _AddButton extends StatelessWidget {
  const _AddButton({required this.icon, required this.label, required this.onTap, this.primary = false});
  final IconData icon;
  final String label;
  final VoidCallback onTap;
  final bool primary;

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    final fg = primary ? Colors.white : c.text;
    return Material(
      color: primary ? Palette.brand600 : c.secondaryFill,
      borderRadius: BorderRadius.circular(16),
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(16),
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 12),
          child: Column(mainAxisAlignment: MainAxisAlignment.center, children: [
            Icon(icon, size: 22, color: fg),
            const SizedBox(height: 6),
            Text(label,
                textAlign: TextAlign.center,
                maxLines: 2,
                style: TextStyle(fontSize: 14.5, fontWeight: FontWeight.w700, color: fg, height: 1.2)),
          ]),
        ),
      ),
    );
  }
}

class _PersonRow extends StatelessWidget {
  const _PersonRow({required this.name, required this.subtitle, this.trailing, this.userId, this.onTap});
  final String? userId;
  final String name;
  final String subtitle;
  final Widget? trailing;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    return InkWell(
      onTap: onTap,
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
        child: Row(children: [
          FriendAvatar(name: name, size: 46, seeu: true, userId: userId),
          const SizedBox(width: 12),
          Expanded(
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text(name, maxLines: 1, overflow: TextOverflow.ellipsis, style: TextStyle(fontSize: 16.5, fontWeight: FontWeight.w600, color: c.text)),
              const SizedBox(height: 2),
              Text(subtitle, maxLines: 1, overflow: TextOverflow.ellipsis, style: TextStyle(color: c.textMuted, fontSize: 13.5)),
            ]),
          ),
          if (trailing != null) ...[const SizedBox(width: 8), trailing!],
        ]),
      ),
    );
  }
}


/// (?) next to the add buttons: what's the difference, and how they link.
Future<void> showFriendVsContactHelp(BuildContext context) => showAppSheet(
      context,
      title: tr.friendVsContactTitle,
      builder: (ctx) {
        final c = ctx.colors;
        Widget block(IconData icon, Color color, String title, String text) => Padding(
              padding: const EdgeInsets.only(bottom: 14),
              child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Container(
                  width: 36,
                  height: 36,
                  decoration: BoxDecoration(color: color.withValues(alpha: 0.15), shape: BoxShape.circle),
                  child: Icon(icon, size: 18, color: color),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Text(title, style: TextStyle(fontWeight: FontWeight.w700, fontSize: 15.5, color: c.text)),
                    const SizedBox(height: 2),
                    Text(text, style: TextStyle(color: c.textMuted, fontSize: 14, height: 1.4)),
                  ]),
                ),
              ]),
            );
        return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
          block(LucideIcons.userRound, c.textMuted, tr.helpContactTitle, tr.helpContactText),
          block(LucideIcons.heartHandshake, Palette.brand600, tr.helpFriendTitle, tr.helpFriendText),
          block(LucideIcons.link2, c.tone(Tone.green).text, tr.helpLinkTitle, tr.helpLinkText),
        ]);
      },
    );
