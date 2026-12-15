// §4.9 Nouveau rendez-vous / Modifier le rendez-vous — now an event:
// visibility (privé / entre amis / public), one date or several timeslots,
// my contacts, invitations to friends. Members (not organizer) only edit
// their personal fields (notes, contacts, status).
import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:lucide_icons_flutter/lucide_icons.dart';

import '../../ads/ads.dart';
import '../../ads/partner_widgets.dart';
import '../../core/i18n.dart';
import '../../core/features.dart';
import 'travel_hint.dart';
import '../../core/theme.dart';
import '../../data/providers.dart';
import '../../domain/dates.dart';
import '../../domain/models.dart';
import '../../domain/selectors.dart';
import '../../domain/text.dart';
import '../../ui/feedback.dart';
import '../../ui/forms.dart';
import '../../ui/kit.dart';
import '../../ui/rows.dart';
import '../../ui/scaffold.dart';
import '../../maps/place_field.dart';
import '../events/event_widgets.dart';
import '../home/to_fix.dart';
import '../misc/fallback_screens.dart';
import '../onboarding/coach.dart';

const maxSlots = 10;

/// A new rendezvous started from a partner ("Créer un rdv ici"): its place.
class RdvPrefill {
  const RdvPrefill({required this.location, this.lat, this.lng, this.link, this.partnerAdId});

  factory RdvPrefill.fromPartner(PartnerAd ad) =>
      RdvPrefill(location: ad.placeLabel, lat: ad.lat, lng: ad.lng, link: ad.website, partnerAdId: ad.id);

  final String location;
  final double? lat;
  final double? lng;
  final String? link;

  /// Counted as "rdv_created" for the partner once the rendezvous is saved.
  final String? partnerAdId;
}

/// The space a LabeledField leaves under itself: not part of what a bubble lights.
const _fieldGap = EdgeInsets.only(bottom: 16);

class RdvFormScreen extends ConsumerWidget {
  const RdvFormScreen({super.key, this.editId, this.preselectContactId, this.initialVisibility, this.prefill});
  final String? editId;
  final RdvPrefill? prefill;
  final String? preselectContactId;
  final EventVisibility? initialVisibility;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final contacts = ref.watch(contactsProvider);
    final rdv = editId == null ? null : ref.watch(rdvProvider(editId!));
    if (rdv != null && rdv.hasValue && rdv.value == null) {
      return MissingItem(title: tr.errRdvNotFound, backLabel: tr.backToHome, backPath: '/');
    }
    final existing = rdv?.value;
    final slots = existing != null && existing.slotsOpen ? ref.watch(slotsProvider(existing.eventId!)) : null;
    final ready = contacts.hasValue && (rdv == null || rdv.hasValue) && (slots == null || slots.hasValue);
    if (!ready) {
      final waiting = contacts.hasError ? contacts : (rdv ?? contacts);
      return AppScaffold(
        title: editId == null ? tr.newRdv : tr.editRdv,
        back: true,
        body: Padding(padding: const EdgeInsets.all(16), child: AsyncBody(value: waiting, builder: (_) => const SizedBox())),
      );
    }
    return _RdvForm(
      contacts: contacts.requireValue,
      existing: existing,
      existingSlots: slots?.value ?? const [],
      preselect: preselectContactId,
      initialVisibility: initialVisibility,
      prefill: editId == null ? prefill : null,
    );
  }
}

class _RdvForm extends ConsumerStatefulWidget {
  const _RdvForm({required this.contacts, this.existing, this.existingSlots = const [], this.preselect, this.initialVisibility, this.prefill});
  final RdvPrefill? prefill;
  final List<Contact> contacts;
  final Rendezvous? existing;
  final List<EventSlot> existingSlots;
  final String? preselect;
  final EventVisibility? initialVisibility;
  @override
  ConsumerState<_RdvForm> createState() => _RdvFormState();
}

class _RdvFormState extends ConsumerState<_RdvForm> {
  late final Set<String> _selected;
  late DateTime _date;
  late TimeOfDay _time;
  late final TextEditingController _title;
  late final TextEditingController _location;
  late final TextEditingController _description;
  late final TextEditingController _link;
  late final TextEditingController _notes;
  final _search = TextEditingController();
  late EventVisibility _visibility;
  bool _multi = false;
  late List<DateTime> _slots;
  RdvStatus? _status;
  bool _share = true;
  late bool _guestsCanInvite;

  /// Map position of the place (picked in the place search); null = free text.
  double? _lat;
  double? _lng;

  /// The user chose a time (not the one prefilled): the partner ad follows it.
  bool _timePicked = false;

  DayMoment? get _adMoment {
    if (!_timePicked) return null;
    if (!_multi) return DayMoment.at(_time.hour);
    return _slots.isEmpty ? null : DayMoment.at(_slots.reduce((a, b) => a.isBefore(b) ? a : b).hour);
  }

  /// The place is a partner's (picked in the carousel): counted once saved.
  String? _partnerAdId;
  bool _busy = false;
  String? _error;

  bool get _editing => widget.existing != null;

  /// Shared fields (date, place, visibility…) belong to the organizer.
  bool get _organizer => widget.existing?.isOrganizer ?? true;

  /// Guest editing: the organizer's card stays in "with whom" (can't be removed).
  bool _locked(ContactLite x) =>
      !_organizer && x.linkedUserId != null && x.linkedUserId == widget.existing?.event?.organizerId;

  @override
  void initState() {
    super.initState();
    final e = widget.existing;
    _selected = {
      ...?e?.contacts.map((c) => c.id),
      if (widget.preselect != null && widget.contacts.any((c) => c.id == widget.preselect)) widget.preselect!,
    };
    final at = e?.appointmentAt ?? nextQuarterHour();
    _date = dayOf(at);
    _time = TimeOfDay(hour: at.hour, minute: at.minute);
    _status = e?.status;
    _visibility = e?.visibility ?? widget.initialVisibility ?? EventVisibility.private;
    // Older events may have no title: start from the one shown everywhere.
    _title = TextEditingController(text: e?.title ?? (e == null ? '' : e.displayTitle));
    _location = TextEditingController(text: e?.location ?? '');
    _description = TextEditingController(text: e?.event?.description ?? '');
    _link = TextEditingController(text: e?.event?.link ?? '');
    _notes = TextEditingController(text: e?.notes ?? '');
    _multi = e?.slotsOpen ?? false;
    _guestsCanInvite = e?.event?.guestsCanInvite ?? true;
    _lat = e?.event?.lat;
    _lng = e?.event?.lng;
    final p = widget.prefill;
    if (p != null) {
      _location.text = p.location;
      _lat = p.lat;
      _lng = p.lng;
      if (p.link != null && normalizeLink(p.link!) != null) _link.text = p.link!;
      _partnerAdId = p.partnerAdId;
    }
    _slots = widget.existingSlots.isNotEmpty
        ? [for (final s in widget.existingSlots) s.startsAt]
        : [at, at.add(const Duration(days: 1))];
  }

  @override
  void dispose() {
    for (final c in [_title, _location, _description, _link, _notes, _search]) {
      c.dispose();
    }
    super.dispose();
  }

  DateTime get _at => DateTime(_date.year, _date.month, _date.day, _time.hour, _time.minute);


  List<Contact> get _selectedContacts =>
      widget.contacts.where((c) => _selected.contains(c.id)).toList()..sort((a, b) => compareNames(a.name, b.name));

  List<Contact> get _friendParticipants => _selectedContacts.where((c) => c.linkedUserId != null).toList();

  // A private event may start with nobody: right after creating it, the
  // invitation link sheet opens (someone new to SeeU has no friends yet).
  bool get _contactsRequired => false;


  bool _linkInvalid = false;

  /// Where the date / title / place start, and the fields that can be wrong.
  final _whenKey = GlobalKey();
  final _linkKey = GlobalKey();
  final _slotsKey = GlobalKey();

  /// The first tap on "Planifier" with nothing below the contacts filled in
  /// shows those fields (on small phones the contacts fill the screen).
  bool _reviewed = false;

  void _reveal(GlobalKey key) {
    final ctx = key.currentContext;
    if (ctx != null) Scrollable.ensureVisible(ctx, alignment: 0.05, duration: const Duration(milliseconds: 350), curve: Curves.easeOut);
  }

  /// The title is optional: "Rdv avec Léa, Tom", else "Rdv à Café Belga", else "Rendez-vous".
  String get _autoTitle {
    final names = _selectedContacts.map((c) => c.name).toList();
    if (names.isNotEmpty) {
      return names.length <= 3 ? tr.autoTitleWith(names.join(', ')) : tr.autoTitleWithMore(names.take(2).join(', '), names.length - 2);
    }
    final place = _location.text.split(',').first.trim();
    if (place.isNotEmpty && place != tr.placeVideo && place != tr.placeTbd) {
      return place == tr.placeAtMine ? tr.autoTitleAtMine : tr.autoTitleAt(place);
    }
    return tr.autoTitleDefault;
  }

  Future<void> _save() async {
    FocusScope.of(context).unfocus();
    if (_contactsRequired && _selected.isEmpty) return setState(() => _error = tr.chooseOneContact);
    if (_organizer && _link.text.trim().isNotEmpty && normalizeLink(_link.text) == null) {
      setState(() => _linkInvalid = true);
      return _reveal(_linkKey);
    }
    final slots = (_slots.toSet().toList()..sort());
    if (_multi && slots.length < 2) {
      setState(() => _error = tr.slotsAtLeastTwo);
      return _reveal(_slotsKey);
    }
    if (!_editing && _organizer && !_reviewed && _title.text.trim().isEmpty && _location.text.trim().isEmpty) {
      _reviewed = true;
      _reveal(_whenKey);
      showToast(tr.formCheckBelow, kind: ToastKind.info);
      return;
    }
    setState(() {
      _error = null;
      _busy = true;
    });
    final api = ref.read(apiProvider);
    final invite = !_editing && _share && _visibility != EventVisibility.public
        ? _friendParticipants.map((f) => f.linkedUserId!).toList()
        : <String>[];
    final input = EventInput(
      rdvId: widget.existing?.id,
      visibility: _visibility,
      title: _organizer && _title.text.trim().isEmpty ? _autoTitle : _title.text,
      location: _location.text,
      description: _description.text,
      notes: _notes.text,
      appointmentAt: _multi ? null : (_organizer ? _at : widget.existing!.appointmentAt),
      status: _editing ? (_status ?? RdvStatus.planifie) : RdvStatus.planifie,
      slots: _multi ? slots : const [],
      contactIds: _selected.toList(),
      inviteUserIds: invite,
      guestsCanInvite: _guestsCanInvite,
      link: _organizer ? normalizeLink(_link.text) : widget.existing?.event?.link,
      lat: _organizer ? _lat : widget.existing?.event?.lat,
      lng: _organizer ? _lng : widget.existing?.event?.lng,
    );
    final id = await guard(
      () => api.saveEvent(input),
      success: _editing
          ? tr.rdvUpdated
          : invite.isEmpty
                  ? tr.rdvPlanned
                  : invite.length == 1
                      ? tr.invitationSentTo(_friendParticipants.first.name)
                      : tr.invitationsSentN(invite.length),
    );
    if (!mounted) return;
    setState(() => _busy = false);
    if (id == null) return;
    if (!_editing && _partnerAdId != null) ref.read(adTrackerProvider).trackId(_partnerAdId!, 'rdv_created');
    refreshData(ref);
    if (_editing) {
      context.pop();
    } else {
      final alone = _visibility == EventVisibility.private && _selected.isEmpty;
      context.pushReplacement(alone ? '/rdv/$id?share=1' : '/rdv/$id');
    }
  }

  /// "Choisir ce lieu" in the carousel: the partner becomes the place.
  void _usePartner(PartnerAd ad) {
    FocusScope.of(context).unfocus();
    setState(() {
      _location.text = ad.placeLabel;
      _lat = ad.lat;
      _lng = ad.lng;
      if (_link.text.trim().isEmpty && ad.website != null && normalizeLink(ad.website!) != null) _link.text = ad.website!;
      _linkInvalid = false;
      _partnerAdId = ad.id;
    });
  }

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    final selected = _selectedContacts;
    final friends = _friendParticipants;
    final shown = (widget.contacts.where((x) => contactMatches(x, _search.text)).toList()..sort((a, b) => compareNames(a.name, b.name)));
    final canPublic = ref.watch(canCreatePublicProvider).value ?? false;
    final e = widget.existing;

    return AppScaffold(
      title: _editing ? tr.editRdv : tr.newRdv,
      back: true,
      bottom: BottomActionBar(
        child: AppButton(
          _editing ? tr.saveChanges : (_multi ? tr.proposeSlots : tr.planTheRdv),
          size: ButtonSize.lg,
          full: true,
          loading: _busy,
          onPressed: _save,
        ),
      ),
      body: GestureDetector(
        onTap: () => FocusScope.of(context).unfocus(),
        // Not lazy: the "?" explains fields further down too.
        child: PageList(lazy: false, children: [
          // 0. Who can see it
          if (_organizer)
            CoachTarget(
              tip: Tip.formVisibility,
              trim: _fieldGap,
              child: LabeledField(
                label: tr.whoCanSee,
                icon: LucideIcons.eye,
                child: VisibilityPicker(
                  value: _visibility,
                  publicAllowed: canPublic || _visibility == EventVisibility.public,
                  onChanged: (v) => setState(() {
                    _visibility = v;
                    if (v == EventVisibility.public) _multi = false;
                  }),
                ),
              ),
            )
          else if (e != null) ...[
            const SizedBox(height: 12),
            InfoBox(
              tone: Tone.brand,
              child: Text(tr.memberEditHint, style: const TextStyle(fontSize: 13.5)),
            ),
            const SizedBox(height: 4),
          ],

          // 1. Who takes part. Nobody in my list yet (often a new user): one
          // short line, no "create a contact" detour; the invitation link
          // comes right after creating the event.
          CoachTarget(
            tip: Tip.formWithWhom,
            enabled: _organizer && _visibility != EventVisibility.public,
            trim: _fieldGap,
            child: LabeledField(
            label: _contactsRequired ? tr.participants : tr.withWhomOptional,
            icon: LucideIcons.users,
            required: _contactsRequired,
            hint: !_organizer || widget.contacts.isEmpty
                ? null
                : (_visibility == EventVisibility.private ? tr.withWhomPrivateHint : tr.withWhomHint),
            error: _error == tr.chooseOneContact ? _error : null,
            child: widget.contacts.isEmpty
                ? Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 4),
                    child: Text(
                      _visibility == EventVisibility.contacts ? tr.withWhomEmptyFriends : tr.withWhomEmptyPrivate,
                      style: TextStyle(color: c.textMuted, fontSize: 14.5, height: 1.4),
                    ),
                  )
                : Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
                    if (selected.isNotEmpty) ...[
                      Wrap(spacing: 8, runSpacing: 8, children: [
                        for (final s in selected)
                          InputChip(
                            avatar: Avatar(name: s.name, path: s.photoPath, size: 24, seeu: s.linkedUserId != null, userId: s.linkedUserId),
                            label: Row(mainAxisSize: MainAxisSize.min, children: [
                              Text(s.name),
                              if (s.linkedUserId != null) ...[
                                const SizedBox(width: 5),
                                Icon(LucideIcons.heartHandshake, size: 14, color: c.tone(Tone.brand).fg),
                              ],
                            ]),
                            labelStyle: TextStyle(color: c.tone(Tone.brand).fg, fontWeight: FontWeight.w500),
                            backgroundColor: c.tone(Tone.brand).bg,
                            side: BorderSide.none,
                            shape: const StadiumBorder(),
                            deleteButtonTooltipMessage: _locked(s.lite) ? tr.organizer : tr.removeName(s.name),
                            deleteIcon: _locked(s.lite)
                                ? Icon(LucideIcons.lock, size: 14, color: c.tone(Tone.brand).fg)
                                : Icon(LucideIcons.x, size: 16, color: c.tone(Tone.brand).fg),
                            onDeleted: _locked(s.lite) ? () {} : () => setState(() => _selected.remove(s.id)),
                          ),
                      ]),
                      const SizedBox(height: 10),
                    ],
                    SearchField(controller: _search, hint: tr.searchContact, onChanged: (_) => setState(() {})),
                    const SizedBox(height: 8),
                    AppCard(
                      padding: EdgeInsets.zero,
                      child: ConstrainedBox(
                        // Small phones: the fields below the contacts must still show.
                        constraints: BoxConstraints(maxHeight: math.min(260, MediaQuery.sizeOf(context).height * 0.26)),
                        child: shown.isEmpty
                            ? Padding(
                                padding: const EdgeInsets.all(20),
                                child: Text(tr.noMatchingContact, textAlign: TextAlign.center, style: TextStyle(color: c.textMuted)),
                              )
                            : ListView.builder(
                                shrinkWrap: true,
                                itemCount: shown.length,
                                itemBuilder: (_, i) {
                                  final x = shown[i];
                                  final on = _selected.contains(x.id);
                                  return CheckboxListTile(
                                    value: on,
                                    onChanged: _locked(x.lite) ? null : (_) => setState(() => on ? _selected.remove(x.id) : _selected.add(x.id)),
                                    controlAffinity: ListTileControlAffinity.trailing,
                                    activeColor: Palette.brand600,
                                    shape: const RoundedRectangleBorder(),
                                    secondary: FriendAvatar(name: x.name, path: x.photoPath, size: 38, isFriend: x.linkedUserId != null, userId: x.linkedUserId),
                                    title: Text(x.name, style: TextStyle(fontWeight: FontWeight.w500, color: c.text)),
                                    subtitle: ContactKindLine(linkedUserId: x.linkedUserId, categories: x.categories),
                                  );
                                },
                              ),
                      ),
                    ),
                  ]),
          ),
          ),

          // 2. When: one date or several timeslots (organizer)
          if (_organizer) ...[
            SizedBox(key: _whenKey, height: 0),
            if (_visibility != EventVisibility.public && !(_editing && !_multi && e!.status != RdvStatus.planifie)) ...[
              const SizedBox(height: 16),
              CoachTarget(
                tip: Tip.formDateMode,
                child: SegmentedControl<bool>(
                  options: [(false, tr.oneDate), (true, tr.severalSlots)],
                  value: _multi,
                  onChanged: (v) => setState(() {
                    _multi = v;
                    _error = null;
                  }),
                ),
              ),
              // room between the switch and the "Date / Heure" or "Créneaux proposés" title below
              const SizedBox(height: 18),
            ],
            if (_multi)
              CoachTarget(
                tip: Tip.formSlots,
                trim: _fieldGap,
                child: _SlotsEditor(
                  key: _slotsKey,
                  slots: _slots,
                  error: _error == tr.slotsAtLeastTwo ? _error : null,
                  onChanged: (v) => setState(() {
                    _slots = v;
                    _timePicked = true;
                  }),
                ),
              )
            else
              Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Expanded(
                  flex: 3,
                  child: LabeledField(
                    label: tr.date,
                    icon: LucideIcons.calendar,
                    required: true,
                    child: DateField(
                      compact: true,
                      value: _date,
                      onChanged: (d) => setState(() {
                        _date = d ?? _date;
                      }),
                    ),
                  ),
                ),
                const SizedBox(width: 10),
                Expanded(
                  flex: 2,
                  child: LabeledField(
                    label: tr.time,
                    icon: LucideIcons.clock,
                    required: true,
                    child: TimeField(
                      value: _time,
                      onChanged: (t) => setState(() {
                        _time = t;
                        _timePicked = true;
                      }),
                    ),
                  ),
                ),
              ]),

            // A day I'm holding for an event that's still choosing its date.
            if (!_multi)
              Builder(builder: (_) {
                final warning = heldWarning(
                    heldDays(ref, ref.watch(plannedRdvProvider).value ?? const <Rendezvous>[]), _date,
                    exceptRdv: widget.existing?.id);
                if (warning == null) return const SizedBox.shrink();
                return Padding(
                  padding: const EdgeInsets.only(bottom: 12),
                  child: InfoBox(tone: Tone.amber, child: Text(warning, style: const TextStyle(fontSize: 13.5, height: 1.35))),
                );
              }),
            // 3. Title, place, description
            // Optional: left empty, the hint is the title it gets.
            LabeledField(
              label: tr.titleOptional,
              icon: LucideIcons.type,
              child: AppTextField(controller: _title, hint: _autoTitle, maxLength: 120),
            ),
            LabeledField(
              label: tr.placeOptional,
              icon: LucideIcons.mapPin,
              child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
                PlaceField(
                  controller: _location,
                  lat: _lat,
                  lng: _lng,
                  onPlace: (p) => setState(() => (_lat = p?.lat, _lng = p?.lng, _partnerAdId = null)),
                ),
                // Far from home: who lives there ("you could see them during your stay")
                if (_lat != null && _lng != null) TravelFormHint(lat: _lat!, lng: _lng!, eventId: widget.existing?.eventId),
                // New events only: a partner around the place (or a small ad), not once a partner is the place.
                if (!_editing && _partnerAdId == null) FormAdBanner(lat: _lat, lng: _lng, moment: _adMoment, onPick: _usePartner),
              ]),
            ),
            LabeledField(
              key: _linkKey,
              label: tr.linkLabel,
              icon: LucideIcons.link,
              error: _linkInvalid ? tr.errBadLink : null,
              child: AppTextField(
                controller: _link,
                hint: tr.linkHint,
                keyboardType: TextInputType.url,
                maxLength: 500,
                onChanged: (_) {
                  if (_linkInvalid) setState(() => _linkInvalid = false);
                },
              ),
            ),
            LabeledField(
              label: tr.descriptionLabel,
              icon: LucideIcons.alignLeft,
              tag: tr.tagShared,
              hint: _visibility == EventVisibility.private ? tr.descriptionHintAll : tr.descriptionHint,
              child: AppTextField(controller: _description, hint: tr.descriptionPlaceholder, maxLines: 4, maxLength: 2000),
            ),
          ] else if (e != null) ...[
            const SizedBox(height: 16),
            AppCard(
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text(e.displayTitle, style: TextStyle(fontWeight: FontWeight.w700, fontSize: 16, color: c.text)),
                const SizedBox(height: 4),
                Text(e.slotsOpen ? tr.dateToChoose : formatDayTime(e.appointmentAt), style: TextStyle(color: c.textMuted)),
                if (e.location != null) Text(e.location!, style: TextStyle(color: c.textMuted)),
              ]),
            ),
          ],

          // 3b. May guests bring their own friends? (public events: anyone joins anyway)
          // (the field above already leaves 16 px: same gap below the card)
          if (_organizer && _visibility != EventVisibility.public) ...[
            CoachTarget(
              tip: Tip.formGuests,
              radius: Radii.card,
              padding: 3,
              child: AppCard(
                child: ToggleRow(
                  title: tr.guestsCanInvite,
                  subtitle: _guestsCanInvite ? tr.guestsCanInviteOnHelp : tr.guestsCanInviteHelp,
                  value: _guestsCanInvite,
                  onChanged: (v) => setState(() => _guestsCanInvite = v),
                ),
              ),
            ),
            const SizedBox(height: 16),
          ],

          // 4. Private notes
          CoachTarget(
            tip: Tip.formNotes,
            trim: _fieldGap,
            child: LabeledField(
              label: tr.notesOptional,
              icon: LucideIcons.stickyNote,
              tag: tr.tagPersonal,
              hint: tr.notesPrivateHint,
              child: AppTextField(controller: _notes, hint: tr.notesRdvHint, maxLines: 4),
            ),
          ),

          if (_editing && _organizer && !(e?.slotsOpen ?? false))
            LabeledField(
              label: tr.status,
              icon: LucideIcons.flag,
              hint: switch (_status) {
                RdvStatus.valide => tr.statusHintDone,
                RdvStatus.annule => _organizer && _visibility != EventVisibility.private ? tr.statusHintCancelledAll : tr.statusHintCancelled,
                _ => tr.statusHintPlanned,
              },
              child: SegmentedControl<RdvStatus>(
                options: [
                  for (final s in RdvStatus.values)
                    if (_organizer || s != RdvStatus.annule || _status == RdvStatus.annule) (s, s.label),
                ],
                value: _status ?? RdvStatus.planifie,
                onChanged: (v) => setState(() => _status = v),
              ),
            ),

          if (!_editing) ...[
            // 6. Invite the friends among my contacts
            if (friends.isNotEmpty && _visibility != EventVisibility.public) ...[
              const SizedBox(height: 12),
              AppCard(
                color: c.brandSoft,
                borderColor: c.isDark ? Palette.brand900 : Palette.brand200,
                child: ToggleRow(
                  title: tr.sendTo(joinNames(friends.map((f) => f.name).toList())),
                  subtitle: !_share
                      ? tr.shareOffHelp
                      : _multi
                              ? tr.shareSlotsHelp
                              : tr.sharePlannedHelp,
                  value: _share,
                  onChanged: (v) => setState(() => _share = v),
                ),
              ),
            ],
            if (_visibility == EventVisibility.contacts) ...[
              const SizedBox(height: 12),
              InfoBox(tone: Tone.violet, child: Text(tr.contactsBroadcastHint, style: const TextStyle(fontSize: 13.5))),
            ],
            const SizedBox(height: 12),
            Text(_visibility == EventVisibility.public ? tr.publicPhotosHint : tr.photosAfterSave,
                style: TextStyle(color: c.textMuted, fontSize: 13)),
          ],
        ]),
      ),
    );
  }
}

/// Three cards: private / friends / public (public only for allowed creators).
class VisibilityPicker extends StatelessWidget {
  const VisibilityPicker({super.key, required this.value, required this.onChanged, this.publicAllowed = false});
  final EventVisibility value;
  final ValueChanged<EventVisibility> onChanged;
  final bool publicAllowed;

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    Widget option(EventVisibility v, String help) {
      final selected = v == value;
      final enabled = v != EventVisibility.public || publicAllowed;
      final t = c.tone(visibilityTone(v));
      return Padding(
        padding: const EdgeInsets.only(bottom: 8),
        child: Opacity(
          opacity: enabled ? 1 : 0.5,
          child: AppCard(
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
            borderColor: selected ? t.solid : null,
            color: selected ? t.bg : null,
            onTap: enabled ? () => onChanged(v) : null,
            child: Row(children: [
              Container(
                width: 38,
                height: 38,
                decoration: BoxDecoration(color: selected ? t.solid : t.bg, shape: BoxShape.circle),
                child: Icon(visibilityIcon(v), size: 19, color: selected ? Colors.white : t.fg),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text(v.label, style: TextStyle(fontWeight: FontWeight.w700, fontSize: 15.5, color: c.text)),
                  const SizedBox(height: 2),
                  Text(enabled ? help : tr.publicReserved, style: TextStyle(fontSize: 13, color: c.textMuted, height: 1.3)),
                ]),
              ),
              if (selected) Icon(LucideIcons.circleCheck, color: t.solid),
            ]),
          ),
        ),
      );
    }

    return Column(children: [
      option(EventVisibility.private, tr.visPrivateHelp),
      option(EventVisibility.contacts, tr.visContactsHelp),
      // Public events are hidden for now (an event already public keeps its choice).
      if (Features.publicEvents || value == EventVisibility.public) option(EventVisibility.public, tr.visPublicHelp),
    ]);
  }
}

class _SlotsEditor extends StatelessWidget {
  const _SlotsEditor({super.key, required this.slots, required this.onChanged, this.error});
  final List<DateTime> slots;
  final ValueChanged<List<DateTime>> onChanged;
  final String? error;

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    return LabeledField(
      label: tr.slotsLabel,
      icon: LucideIcons.calendarClock,
      hint: '${tr.slotsHint} ${tr.slotsOrganizerOnlyFree}',
      error: error,
      child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        for (var i = 0; i < slots.length; i++)
          Padding(
            padding: const EdgeInsets.only(bottom: 8),
            child: Row(children: [
              Expanded(
                flex: 3,
                child: DateField(
                  compact: true,
                  value: dayOf(slots[i]),
                  onChanged: (d) {
                    if (d == null) return;
                    final s = slots[i];
                    onChanged([...slots]..[i] = DateTime(d.year, d.month, d.day, s.hour, s.minute));
                  },
                ),
              ),
              const SizedBox(width: 8),
              Expanded(
                flex: 2,
                child: TimeField(
                  value: TimeOfDay(hour: slots[i].hour, minute: slots[i].minute),
                  onChanged: (t) {
                    final s = slots[i];
                    onChanged([...slots]..[i] = DateTime(s.year, s.month, s.day, t.hour, t.minute));
                  },
                ),
              ),
              IconButton(
                tooltip: tr.remove,
                onPressed: slots.length <= 2 ? null : () => onChanged([...slots]..removeAt(i)),
                icon: Icon(LucideIcons.x, color: slots.length <= 2 ? c.textSubtle : c.textMuted),
              ),
            ]),
          ),
        if (slots.length < maxSlots)
          AppButton(
            tr.addSlot,
            icon: LucideIcons.plus,
            variant: ButtonVariant.secondary,
            onPressed: () => onChanged([...slots, slots.last.add(const Duration(days: 1))]),
          ),
      ]),
    );
  }
}
