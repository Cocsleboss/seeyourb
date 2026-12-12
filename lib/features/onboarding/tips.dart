// Everything the tutorial explains, one sentence each. Each element of the app
// wraps itself in a CoachTarget with its Tip.
//
// A Tip is a concept: explained once, wherever it's met first, never again.
// Only the [essential] ones show on their own (a short tour when a screen
// opens for the first time, see coach.dart); the others are explained by the
// "?" of their page only.
import '../../core/i18n.dart';

enum Tip {
  /// The 3 intro pages, or the "invited" welcome sheet (not a bubble).
  intro,

  /// The "?" of the pages: the last step of the first tour.
  help,

  // Home
  homeSections,
  homeAddFirst,
  homeBirthday,
  homeToConfirm,
  homeDue,
  homeAgenda,
  homeFab,
  homeFeed,

  // Contacts
  contactsFriend,
  contactsCreate,
  contactsImport,
  contactsUnlinked,
  contactsRequest,
  contactsSort,
  contactFollowUp,
  contactActions,
  contactSeeSoon,
  contactFriend,
  contactFormLastSeen,
  contactFormFrequency,
  importPick,
  importFrequency,

  // New / edit event
  formVisibility,
  formWithWhom,
  formDateMode,
  formSlots,
  formGuests,
  formNotes,

  // Event page
  eventEdit,
  eventMenu,
  eventRsvp,
  eventDidItHappen,
  eventPollGuest,
  eventPollOrganizer,
  eventChat,
  eventPeople,
  eventViaLink,
  eventPhotos,
  eventNotes,

  // History, profiles, settings
  historyViews,
  historyFilter,
  dayReview,
  profileAddFriend,
  settingsShare,
  settingsPublic,
  settingsNotifications,
  settingsReplay,
  publicToggle;

  /// Shown on its own, the first time its screen opens with it: what people
  /// would otherwise get wrong (who sees or receives what, contact vs SeeU
  /// friend, one date vs several timeslots) or the core loop (a rhythm per
  /// person → a nudge → plan or "Vu" → the counter starts over).
  bool get essential => switch (this) {
        homeAddFirst || homeDue || homeToConfirm => true,
        contactsFriend || contactsCreate || contactsUnlinked => true,
        contactFormFrequency || importPick => true,
        formVisibility || formWithWhom || formDateMode => true,
        eventPollGuest || eventPollOrganizer => true,
        _ => false,
      };

  String get text => switch (this) {
        intro => tr.welcome1Title,
        help => tr.tipHelp,
        homeSections => tr.tipHomeSections,
        homeAddFirst => tr.tipHomeAddFirst,
        homeBirthday => tr.tipHomeBirthday,
        homeToConfirm => tr.tipHomeToConfirm,
        homeDue => tr.tipHomeDue,
        homeAgenda => tr.tipHomeAgenda,
        homeFab => tr.tipHomeFab,
        homeFeed => tr.tipHomeFeed,
        contactsFriend => tr.tipContactsFriend,
        contactsCreate => tr.tipContactsCreate,
        contactsImport => tr.tipContactsImport,
        contactsUnlinked => tr.tipContactsUnlinked,
        contactsRequest => tr.tipContactsRequest,
        contactsSort => tr.tipContactsSort,
        contactFollowUp => tr.tipContactFollowUp,
        contactActions => tr.tipContactActions,
        contactSeeSoon => tr.tipContactSeeSoon,
        contactFriend => tr.tipContactFriend,
        contactFormLastSeen => tr.tipContactFormLastSeen,
        contactFormFrequency => tr.tipContactFormFrequency,
        importPick => tr.tipImportPick,
        importFrequency => tr.tipImportFrequency,
        formVisibility => tr.tipFormVisibility,
        formWithWhom => tr.tipFormWithWhom,
        formDateMode => tr.tipFormDateMode,
        formSlots => tr.tipFormSlots,
        formGuests => tr.tipFormGuests,
        formNotes => tr.tipFormNotes,
        eventEdit => tr.tipEventEdit,
        eventMenu => tr.tipEventMenu,
        eventRsvp => tr.tipEventRsvp,
        eventDidItHappen => tr.tipEventDidItHappen,
        eventPollGuest => tr.tipEventPollGuest,
        eventPollOrganizer => tr.tipEventPollOrganizer,
        eventChat => tr.tipEventChat,
        eventPeople => tr.tipEventPeople,
        eventViaLink => tr.tipEventViaLink,
        eventPhotos => tr.tipEventPhotos,
        eventNotes => tr.tipEventNotes,
        historyViews => tr.tipHistoryViews,
        historyFilter => tr.tipHistoryFilter,
        dayReview => tr.tipDayReview,
        profileAddFriend => tr.tipProfileAddFriend,
        settingsShare => tr.tipSettingsShare,
        settingsPublic => tr.tipSettingsPublic,
        settingsNotifications => tr.tipSettingsNotifications,
        settingsReplay => tr.tipSettingsReplay,
        publicToggle => tr.tipPublicToggle,
      };
}
