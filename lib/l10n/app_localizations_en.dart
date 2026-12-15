// ignore: unused_import
import 'package:intl/intl.dart' as intl;

import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for English (`en`).
class AppLocalizationsEn extends AppLocalizations {
  AppLocalizationsEn([String locale = 'en']) : super(locale);

  @override
  String get languageName => 'English';

  @override
  String get and => 'and';

  @override
  String andOthers(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: 'and $n others',
      one: 'and 1 other',
    );
    return '$_temp0';
  }

  @override
  String get today => 'Today';

  @override
  String get tomorrow => 'Tomorrow';

  @override
  String get yesterday => 'Yesterday';

  @override
  String dayAtTime(String day, String time) {
    return '$day at $time';
  }

  @override
  String get greetingNight => 'Good night';

  @override
  String get greetingMorning => 'Good morning';

  @override
  String get greetingAfternoon => 'Good afternoon';

  @override
  String get greetingEvening => 'Good evening';

  @override
  String nDays(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n days',
      one: '1 day',
    );
    return '$_temp0';
  }

  @override
  String nWeeks(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n weeks',
      one: '1 week',
    );
    return '$_temp0';
  }

  @override
  String nMonths(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n months',
      one: '1 month',
    );
    return '$_temp0';
  }

  @override
  String nYears(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n years',
      one: '1 year',
    );
    return '$_temp0';
  }

  @override
  String nYearsHalf(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n and a half years',
      one: 'a year and a half',
    );
    return '$_temp0';
  }

  @override
  String shortDays(int n) {
    return '${n}d';
  }

  @override
  String shortWeeks(int n) {
    return '${n}w';
  }

  @override
  String shortMonths(int n) {
    return '${n}mo';
  }

  @override
  String shortYears(int n) {
    return '${n}y';
  }

  @override
  String dueOverdue(String duration) {
    return 'Overdue by $duration';
  }

  @override
  String get dueToday => 'Catch up today';

  @override
  String get dueTodayShort => 'Today';

  @override
  String dueIn(String duration) {
    return 'Catch up in $duration';
  }

  @override
  String everyDays(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: 'every $n days',
      one: 'every day',
    );
    return '$_temp0';
  }

  @override
  String everyWeeks(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: 'every $n weeks',
      one: 'every week',
    );
    return '$_temp0';
  }

  @override
  String everyMonths(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: 'every $n months',
      one: 'every month',
    );
    return '$_temp0';
  }

  @override
  String everyYears(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: 'every $n years',
      one: 'every year',
    );
    return '$_temp0';
  }

  @override
  String unitDays(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: 'days',
      one: 'day',
    );
    return '$_temp0';
  }

  @override
  String unitWeeks(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: 'weeks',
      one: 'week',
    );
    return '$_temp0';
  }

  @override
  String unitMonths(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: 'months',
      one: 'month',
    );
    return '$_temp0';
  }

  @override
  String unitYears(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: 'years',
      one: 'year',
    );
    return '$_temp0';
  }

  @override
  String get statusPlanned => 'Planned';

  @override
  String get statusDone => 'Happened';

  @override
  String get statusCancelled => 'Cancelled';

  @override
  String get rsvpPending => 'Maybe';

  @override
  String get rsvpAccepted => 'Going';

  @override
  String get rsvpDeclined => 'Declined';

  @override
  String withNames(String names) {
    return 'With $names';
  }

  @override
  String withNamesMore(String names, int n) {
    return 'With $names and $n others';
  }

  @override
  String get aFriend => 'A friend';

  @override
  String get catFamily => 'Family';

  @override
  String get catFriends => 'Friends';

  @override
  String get catWork => 'Work';

  @override
  String get catOther => 'Other';

  @override
  String get usernameHint =>
      '3 to 20 characters: lowercase letters, digits, dot and underscore.';

  @override
  String usernameTooShort(int n) {
    return 'At least $n characters.';
  }

  @override
  String get usernameBadStart => 'Must start with a letter or a digit.';

  @override
  String get errNetwork => 'No connection. Check your network.';

  @override
  String get errGeneric => 'Something went wrong.';

  @override
  String get errSessionExpired => 'Session expired, please sign in again.';

  @override
  String get errForbidden => 'Action not allowed.';

  @override
  String get errUsernameTaken => 'This username is already taken.';

  @override
  String get errUsernameInvalid => 'Invalid username.';

  @override
  String get errFriendAlreadyLinked =>
      'This friend is already linked to another contact.';

  @override
  String get errDuplicate => 'This already exists.';

  @override
  String get errFileTooLarge => 'File too large (10 MB max).';

  @override
  String get errBadCredentials => 'Wrong email or password.';

  @override
  String get errEmailNotConfirmed =>
      'Please confirm your email address first (link sent by email).';

  @override
  String get errEmailTaken => 'An account already exists with this email.';

  @override
  String get errWeakPassword =>
      'The password must be at least 8 characters long.';

  @override
  String get errRateLimit => 'Too many attempts, try again in a few minutes.';

  @override
  String get errSignupsDisabled => 'Sign-ups are disabled.';

  @override
  String get errInvalidEmail => 'Invalid email address.';

  @override
  String get errSamePassword => 'Choose a password different from the old one.';

  @override
  String get errLinkExpired => 'Invalid or expired link.';

  @override
  String get errNotFriends => 'This person is not one of your SeeU friends.';

  @override
  String get errNoLongerFriends => 'You are no longer friends on SeeU.';

  @override
  String get errRdvNotFound => 'Event not found.';

  @override
  String get errInviteNotFound => 'Invitation not found.';

  @override
  String get errRdvGone => 'This event no longer exists.';

  @override
  String get errRdvCancelled => 'This event is cancelled.';

  @override
  String get errWaveAlready => 'You already waved at them today.';

  @override
  String get errAlreadyAnswered => 'You already answered this invitation.';

  @override
  String get errBadAnswer => 'Invalid answer.';

  @override
  String get errRequestNotFound => 'Request not found.';

  @override
  String get errNotOrganizer => 'Only the organizer can do this.';

  @override
  String get errPublicNotAllowed =>
      'You don\'t have access to public events yet.';

  @override
  String get errSlotsClosed => 'Timeslot voting is closed.';

  @override
  String get errSlotsNotAllowed =>
      'Multiple timeslots aren\'t available for public events.';

  @override
  String get errEventNotVisible => 'This event isn\'t available.';

  @override
  String get errBlocked => 'This action isn\'t possible with this person.';

  @override
  String get errChatReadOnly => 'Only the organizer can post here.';

  @override
  String get errPhotosOrganizerOnly => 'Only the organizer can add photos.';

  @override
  String get errNotParticipant => 'Join the event to take part.';

  @override
  String get errTooManySlots => '10 timeslots maximum.';

  @override
  String errContactsAddedBeforeError(int n, Object error) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n contacts added before the error: $error',
      one: '1 contact added before the error: $error',
    );
    return '$_temp0';
  }

  @override
  String get errDeleteAccountFailed =>
      'Can\'t delete the account right now. Try again later.';

  @override
  String get errLinkOtherDevice =>
      'This link must be opened on the device where you requested it. Open the email on that device, or request a new link from this one.';

  @override
  String get tabHome => 'Home';

  @override
  String get tabContacts => 'Contacts';

  @override
  String get tabHistory => 'History';

  @override
  String get tabSettings => 'Settings';

  @override
  String get back => 'Back';

  @override
  String get retry => 'Retry';

  @override
  String get cancel => 'Cancel';

  @override
  String get clear => 'Clear';

  @override
  String get add => 'Add';

  @override
  String get pickDate => 'Pick a date';

  @override
  String get notSeenYet => 'Not seen yet';

  @override
  String seenOn(String date) {
    return 'Seen on $date';
  }

  @override
  String get soonPill => '★ Soon';

  @override
  String get seeuFriend => 'SeeU friend';

  @override
  String get freqCustom => 'Custom';

  @override
  String get categoryOther => 'Other…';

  @override
  String get categoryHint => 'E.g. Neighbours, Sport…';

  @override
  String get pushChannelName => 'SeeU reminders';

  @override
  String get pushChannelDesc => 'Reminders, events and your friends\' activity';

  @override
  String get quickNewRdv => 'New event';

  @override
  String get quickNewContact => 'New contact';

  @override
  String get historyTitle => 'History';

  @override
  String get historyList => 'List';

  @override
  String get historyMonth => 'Month';

  @override
  String get historyEmptyTitle => 'No meetups yet';

  @override
  String get historyEmptyMessage =>
      'Events that happened or were cancelled will show up here.';

  @override
  String get filterAll => 'All';

  @override
  String get filterDone => 'Happened';

  @override
  String get filterCancelled => 'Cancelled';

  @override
  String get historySearchHint => 'Search (contact, title, place)';

  @override
  String get noResults => 'No results';

  @override
  String historyCounts(int nMet, int nCancelled) {
    String _temp0 = intl.Intl.pluralLogic(
      nMet,
      locale: localeName,
      other: '$nMet meetups',
      one: '1 meetup',
    );
    return '$_temp0 · $nCancelled cancelled';
  }

  @override
  String get prevMonth => 'Previous month';

  @override
  String get nextMonth => 'Next month';

  @override
  String get loading => 'Loading…';

  @override
  String get calendarNoneThisMonth => 'No meetups this month.';

  @override
  String calendarMetInMonth(int n, Object month) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n meetups in $month',
      one: '1 meetup in $month',
    );
    return '$_temp0';
  }

  @override
  String calendarDayEvents(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n events',
      one: '1 event',
    );
    return '$_temp0';
  }

  @override
  String get dayNoEvents => 'No events that day';

  @override
  String dayMetCount(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n meetups that day',
      one: '1 meetup that day',
      zero: 'No meetups that day',
    );
    return '$_temp0';
  }

  @override
  String get rsvpToastAccepted => 'Invitation accepted';

  @override
  String get rsvpToastDeclined => 'Invitation declined';

  @override
  String get rsvpToastPending => 'Marked as “maybe”';

  @override
  String get rsvpDecline => 'Decline';

  @override
  String get rsvpAccept => 'Accept';

  @override
  String get rsvpMaybe => 'Maybe';

  @override
  String get statusFutureTitle => 'This event is planned for later';

  @override
  String statusFutureMessage(String when) {
    return 'It is planned for $when. Mark it as happened anyway?';
  }

  @override
  String get statusFutureConfirm => 'Yes, it happened';

  @override
  String get statusToastDone => 'Event confirmed';

  @override
  String get statusToastDoneReset =>
      'Event confirmed: last meetup date updated';

  @override
  String get statusToastCancelled => 'Event cancelled';

  @override
  String get statusToastPlanned => 'Event set back to planned';

  @override
  String get statusSetPlanned => 'Set back to planned';

  @override
  String get statusSetDone => 'Mark as happened';

  @override
  String get statusSetCancelled => 'Cancel it';

  @override
  String inviteSharesMeetup(String name) {
    return '$name shared a meetup with you';
  }

  @override
  String inviteProposes(String name) {
    return '$name invites you to an event';
  }

  @override
  String get inviteTentativeHint =>
      'It\'s already in your agenda as “maybe”. Your friend is only notified if you accept or decline.';

  @override
  String get signOut => 'Sign out';

  @override
  String get offlineTitle => 'You\'re offline';

  @override
  String get offlineMessage =>
      'SeeU needs an internet connection. Check your network and try again.';

  @override
  String get pageNotFound => 'Page not found';

  @override
  String get pageNotFoundMessage => 'This page doesn\'t exist (anymore).';

  @override
  String get backHome => 'Back to home';

  @override
  String get maybeDeleted => 'It may have been deleted.';

  @override
  String get photoAdd => 'Add a photo';

  @override
  String get photoTake => 'Take a photo';

  @override
  String get photoGallery => 'Choose from gallery';

  @override
  String get photoAccessDenied =>
      'Photo access denied. Allow it in your phone settings.';

  @override
  String get photoEmpty => 'Add photos of your shared moments.';

  @override
  String get photoDeleteTitle => 'Delete this photo?';

  @override
  String get irreversible => 'This can\'t be undone.';

  @override
  String get delete => 'Delete';

  @override
  String get photoDeleted => 'Photo deleted';

  @override
  String get close => 'Close';

  @override
  String get pushEnabledToast => 'Notifications enabled 🎉';

  @override
  String get pushBlockedTitle => 'Notifications blocked';

  @override
  String get pushEnableTitle => 'Turn on reminders';

  @override
  String get pushBlockedMessage =>
      'Allow them in your phone settings (Notifications → SeeU), or turn on email reminders in the app Settings.';

  @override
  String get pushEnableMessage =>
      'Get notified when it\'s time to catch up with someone and before each event.';

  @override
  String get openPhoneSettings => 'Open settings';

  @override
  String get seeuSettings => 'SeeU settings';

  @override
  String get enable => 'Turn on';

  @override
  String get languageTitle => 'Language';

  @override
  String get languageSystem => 'Phone language';

  @override
  String get tagline =>
      'Never lose touch with the people you want to see again.';

  @override
  String get configMissing =>
      'Missing configuration: run the app with --dart-define-from-file=config/env.json (SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY).';

  @override
  String get errAccountExists =>
      'An account already exists with this email. Sign in or use “Forgot password”.';

  @override
  String get checkMailboxTitle => 'Check your inbox';

  @override
  String checkMailboxText(String email) {
    return 'A confirmation link was sent to $email. Open it to activate your account (check your spam folder).';
  }

  @override
  String get magicSentTitle => 'Link sent';

  @override
  String magicSentText(String email) {
    return 'Open the link sent to $email to sign in (check your spam folder).';
  }

  @override
  String get resetSentTitle => 'Email sent';

  @override
  String resetSentText(String email) {
    return 'If an account exists for $email, you\'ll receive a link to choose a new password.';
  }

  @override
  String get loginTab => 'Sign in';

  @override
  String get signupTab => 'Sign up';

  @override
  String get magicLink => 'Magic link';

  @override
  String get forgotPassword => 'Forgot password';

  @override
  String get magicLinkHelp =>
      'Get a sign-in link by email, no password needed.';

  @override
  String get forgotHelp =>
      'Enter your email: you\'ll receive a link to choose a new password.';

  @override
  String get firstNameLabel => 'First name (display name)';

  @override
  String get nameExample => 'E.g. Andrea';

  @override
  String get emailLabel => 'Email';

  @override
  String get emailHint => 'you@example.com';

  @override
  String get passwordLabel => 'Password';

  @override
  String get passwordMin => 'At least 8 characters';

  @override
  String get hidePassword => 'Hide password';

  @override
  String get showPassword => 'Show password';

  @override
  String get signIn => 'Sign in';

  @override
  String get createAccount => 'Create my account';

  @override
  String get getLink => 'Get the link';

  @override
  String get sendLink => 'Send the link';

  @override
  String get forgotPasswordQ => 'Forgot password?';

  @override
  String get getMagicLink => 'Get a magic link by email';

  @override
  String get completeProfileTitle => 'Complete your profile';

  @override
  String get completeProfileSub =>
      'Your friends will find you with your username.';

  @override
  String get displayName => 'Display name';

  @override
  String get displayNameHint => 'This is what your friends see.';

  @override
  String get birthDate => 'Date of birth';

  @override
  String get birthDateHint => 'Optional. Only visible to your friends.';

  @override
  String get continueLabel => 'Continue';

  @override
  String signedInAs(String email) {
    return 'Signed in as $email';
  }

  @override
  String get passwordUpdated => 'Password updated';

  @override
  String get newPassword => 'New password';

  @override
  String get backToLogin => 'Back to sign in';

  @override
  String get confirmPassword => 'Confirm the password';

  @override
  String get passwordsDiffer => 'The passwords don\'t match.';

  @override
  String get save => 'Save';

  @override
  String get usernameLabel => 'Username';

  @override
  String usernameAvailable(String username) {
    return '@$username is available';
  }

  @override
  String get usernameCheckFailed => 'Can\'t check right now.';

  @override
  String get usernamePlaceholder => 'user.name';

  @override
  String nowFriendsWith(String name) {
    return 'You\'re now friends with $name';
  }

  @override
  String get requestDeclined => 'Request declined';

  @override
  String get requestCancelled => 'Request cancelled';

  @override
  String get contactsTitle => 'Contacts';

  @override
  String get importContacts => 'Import contacts';

  @override
  String get friendsWithoutCard => 'SeeU friends without a contact card';

  @override
  String get tryAnotherSearch => 'Try another search.';

  @override
  String get groupOverdue => 'Overdue';

  @override
  String get groupThisWeek => 'This week';

  @override
  String get groupUpToDate => 'Up to date';

  @override
  String get addSeeuFriend => 'Add a SeeU friend';

  @override
  String get addContact => 'Create a contact';

  @override
  String get rdvInvitations => 'Event invitations';

  @override
  String get friendRequestsReceived => 'Friend requests received';

  @override
  String get sentYouARequest => 'Sent you a request';

  @override
  String get friendRequestsSent => 'Friend requests sent';

  @override
  String get waitingForAnswer => 'Waiting';

  @override
  String get noContactsTitle => 'No contacts yet';

  @override
  String get noContactsMessage =>
      'Add the people you want to see regularly. Those on SeeU can become your friends: shared events and photos.';

  @override
  String get importFromPhone => 'Import from phone';

  @override
  String get contactsSearchHint => 'Search (name, category, notes, @friend)';

  @override
  String nContacts(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n contacts',
      one: '1 contact',
    );
    return '$_temp0';
  }

  @override
  String nFriends(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n friends',
      one: '1 friend',
    );
    return '$_temp0';
  }

  @override
  String nOverdue(int n) {
    return '$n overdue';
  }

  @override
  String get sortDue => 'Due date';

  @override
  String get sortName => 'Name';

  @override
  String get notInContactsYet => 'not in your contacts yet';

  @override
  String markSeenTitle(String name) {
    return 'Saw $name';
  }

  @override
  String snoozeTitle(String name) {
    return 'Snooze $name';
  }

  @override
  String get seeSoonTitle => 'See soon';

  @override
  String get seeSoonSub =>
      'Pick someone to see without waiting for the end of their period. They\'ll stay at the top of the list until you meet.';

  @override
  String meetingSaved(String name) {
    return 'Meetup with $name saved';
  }

  @override
  String get whenDidYouSee => 'When did you see them?';

  @override
  String get noteOptional => 'A note';

  @override
  String get noteHint => 'A memory, a detail to remember…';

  @override
  String get markSeenHelp =>
      'The last meetup date and the next due date will update automatically. The meetup will show up in the history.';

  @override
  String get saveMeeting => 'Save the meetup';

  @override
  String snoozedUntil(String date) {
    return 'Reminder snoozed until $date';
  }

  @override
  String get remindMeIn => 'Remind me later, in:';

  @override
  String get orOnDate => 'Or on a specific date';

  @override
  String get snooze => 'Snooze';

  @override
  String addedToSeeSoon(String name) {
    return '$name added to the “see soon” list';
  }

  @override
  String get searchContact => 'Search a contact…';

  @override
  String get allAlreadyInList => 'All your contacts are already in the list.';

  @override
  String get noMatchingContact => 'No matching contact.';

  @override
  String ageSuffix(int n) {
    return '($n years old)';
  }

  @override
  String get birthdayToday => 'It\'s their birthday today!';

  @override
  String get birthdayTomorrow => 'Birthday tomorrow';

  @override
  String birthdayInDays(int n) {
    return 'Birthday in $n days';
  }

  @override
  String get contactNotFound => 'Contact not found';

  @override
  String get seeMyContacts => 'See my contacts';

  @override
  String get edit => 'Edit';

  @override
  String get removedFromSeeSoon => 'Removed from the “see soon” list';

  @override
  String get addedToSeeSoonHome => 'Added to the “see soon” list on Home';

  @override
  String get deleteContactTitle => 'Delete this contact?';

  @override
  String get deleteContactMessage =>
      'Their events and photos will be deleted too. This can\'t be undone.';

  @override
  String get contactDeleted => 'Contact deleted';

  @override
  String get friendPill => 'SeeU friend · events and photos can be shared';

  @override
  String get lastMeeting => 'Last meetup';

  @override
  String get notRecordedYet => 'Not recorded yet';

  @override
  String get nextDue => 'Next due date';

  @override
  String get snoozedSuffix => '(snoozed)';

  @override
  String get frequency => 'Frequency';

  @override
  String get planRdv => 'Plan an event';

  @override
  String get seenToday => 'Seen today';

  @override
  String get inSeeSoonRemove => 'In “see soon” · remove';

  @override
  String get information => 'Details';

  @override
  String bornOn(String date) {
    return 'Born on $date';
  }

  @override
  String get rdvSection => 'Events';

  @override
  String get noRdvWithContact => 'No events with this contact yet.';

  @override
  String get upcoming => 'Upcoming';

  @override
  String get past => 'Past';

  @override
  String get gallery => 'Gallery';

  @override
  String get deleteContact => 'Delete contact';

  @override
  String get linkToFriend => 'Link to a SeeU friend';

  @override
  String get linkedToAccount => 'Linked to a SeeU account';

  @override
  String get friendCanShare =>
      'You can send them your events and share photos.';

  @override
  String get wantToMeet => 'Let\'s meet';

  @override
  String wantToMeetSent(String name) {
    return '$name knows you\'d like to meet 👋';
  }

  @override
  String get manage => 'Manage';

  @override
  String get editContact => 'Edit contact';

  @override
  String get nameRequired => 'The name is required.';

  @override
  String get frequencyMin => 'The frequency must be at least 1.';

  @override
  String get contactAdded => 'Contact added';

  @override
  String get contactUpdated => 'Contact updated';

  @override
  String get newContact => 'New contact';

  @override
  String get addTheContact => 'Create contact';

  @override
  String get change => 'Change';

  @override
  String get remove => 'Remove';

  @override
  String get name => 'Name';

  @override
  String get nameHintFull => 'E.g. Mary Smith';

  @override
  String get categories => 'Categories';

  @override
  String get categoriesHint => 'Optional · you can pick several';

  @override
  String get lastMeetingOptional =>
      'Optional. Without a date, the period starts today.';

  @override
  String get noMeetingRecorded => 'No meetup recorded yet';

  @override
  String nextDueInline(String date) {
    return 'Next due date: $date';
  }

  @override
  String get phone => 'Phone';

  @override
  String get phoneHint => 'E.g. +1 555 123 4567';

  @override
  String get emailExample => 'E.g. mary@example.com';

  @override
  String get birthday => 'Birthday';

  @override
  String get notes => 'Notes';

  @override
  String get notesHint => 'Interests, kids, last topic you talked about…';

  @override
  String get requiredFields => '* required fields';

  @override
  String get importReadFailed => 'Can\'t read your contacts on this device.';

  @override
  String get importAllThere => 'All these contacts are already in SeeU.';

  @override
  String importRestTitle(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: 'The remaining $n at once',
      one: 'The last one at once',
    );
    return '$_temp0';
  }

  @override
  String importRestFreq(String freq) {
    return 'Frequency $freq';
  }

  @override
  String importRestCats(String cats) {
    return 'categories $cats';
  }

  @override
  String importRestLast(String date) {
    return 'last meetup on $date';
  }

  @override
  String get addAll => 'Add all';

  @override
  String get ignoreAllFinish => 'Skip all and finish';

  @override
  String nImported(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n contacts imported',
      one: '1 contact imported',
    );
    return '$_temp0';
  }

  @override
  String stepOf(int n) {
    return 'Step $n of 3';
  }

  @override
  String get chooseContacts => 'Choose contacts';

  @override
  String continueN(int n) {
    return 'Continue ($n)';
  }

  @override
  String get ignore => 'Skip';

  @override
  String importN(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: 'Import $n contacts',
      one: 'Import 1 contact',
    );
    return '$_temp0';
  }

  @override
  String get reviewSelection => 'Review the selection';

  @override
  String get fromAddressBook => 'From your address book';

  @override
  String get fromAddressBookHelp =>
      'Choose the people to follow in SeeU. You\'ll then set how often for each. Nothing is saved before the final confirmation.';

  @override
  String get accessMyContacts => 'Access my contacts';

  @override
  String get contactsAccessDenied =>
      'SeeU can\'t access your contacts. Allow it in your phone settings, then try again.';

  @override
  String get searchEllipsis => 'Search…';

  @override
  String nChosen(int n) {
    return '$n selected';
  }

  @override
  String get deselectAll => 'Deselect all';

  @override
  String get selectAll => 'Select all';

  @override
  String contactNofM(int n, int nTotal) {
    return 'Contact $n of $nTotal';
  }

  @override
  String duplicatesSkipped(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n already there, skipped',
      one: '1 already there, skipped',
    );
    return '$_temp0';
  }

  @override
  String get optional => 'Optional';

  @override
  String restAtOnce(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: 'The remaining $n at once…',
      one: 'The last one at once…',
    );
    return '$_temp0';
  }

  @override
  String get noneKept => 'No contact kept.';

  @override
  String nKept(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n contacts kept',
      one: '1 contact kept',
    );
    return '$_temp0';
  }

  @override
  String nIgnored(int n) {
    return '$n skipped';
  }

  @override
  String removeName(String name) {
    return 'Remove $name';
  }

  @override
  String shareAppText(String url) {
    return 'Join me on SeeU, the app to never lose touch with the people you love: $url';
  }

  @override
  String linkFriendTitle(String name) {
    return 'Link $name';
  }

  @override
  String get linkFriendSub =>
      'Which contact is this friend? Their period resets when you confirm an event together.';

  @override
  String linkedFriendToContact(String friend, String contact) {
    return '$friend is linked to the contact $contact';
  }

  @override
  String get createNewContact => 'Create a new contact';

  @override
  String get searchMyContacts => 'Search my contacts…';

  @override
  String get alreadyLinked => 'Already linked';

  @override
  String get suggested => 'Suggested';

  @override
  String get contactUnlinked => 'Contact unlinked';

  @override
  String removeFriendTitle(String name) {
    return 'Remove $name?';
  }

  @override
  String get removeFriendMessage =>
      'Your existing contacts and events are kept, but you won\'t be able to invite each other anymore. Pending invitations are cancelled.';

  @override
  String get friendRemoved => 'Friend removed';

  @override
  String get proposeRdv => 'Suggest an event';

  @override
  String seeContactName(String name) {
    return 'See the contact $name';
  }

  @override
  String get linkToOtherContact => 'Link to another contact';

  @override
  String get unlinkContact => 'Unlink from contact';

  @override
  String get linkToContact => 'Link to a contact';

  @override
  String get removeFromFriends => 'Remove from friends';

  @override
  String linkContactToFriendTitle(String name) {
    return 'Link $name to a SeeU friend';
  }

  @override
  String get linkContactToFriendSub =>
      'You\'ll be able to send them your events and share photos. Each friend can only be linked to one contact.';

  @override
  String linkedContactToFriend(String contact, String friend) {
    return '$contact is linked to $friend';
  }

  @override
  String get noSeeuFriendsYet => 'You don\'t have any SeeU friends yet.';

  @override
  String get addSeeuFriendLong => 'Add a SeeU friend';

  @override
  String linkedTo(String name) {
    return 'Linked to $name';
  }

  @override
  String get addFriendSub =>
      'Search by username. SeeU friends share events and photos.';

  @override
  String get searchFailed => 'Search failed';

  @override
  String requestSentTo(String name) {
    return 'Request sent to $name';
  }

  @override
  String alreadyInvitedYou(String name) {
    return '$name had already invited you: you\'re now friends!';
  }

  @override
  String get requestAlreadySent =>
      'Request already sent, waiting for their answer.';

  @override
  String alreadyFriend(String name) {
    return '$name is already your friend.';
  }

  @override
  String get accountGone => 'This account no longer exists.';

  @override
  String get yourUsername => 'Your username:';

  @override
  String get share => 'Share';

  @override
  String noAccountStartsWith(String handle) {
    return 'No account starts with $handle. Check the spelling, or invite this person to create an account.';
  }

  @override
  String get sendAppLink => 'Send the app link';

  @override
  String get requestSent => 'Request sent';

  @override
  String get alreadyInFriends => 'Already your friend';

  @override
  String greetingName(String greeting, String name) {
    return '$greeting $name 👋';
  }

  @override
  String greetingAlone(String greeting) {
    return '$greeting 👋';
  }

  @override
  String get settings => 'Settings';

  @override
  String get newRdv => 'New event';

  @override
  String invitationsReceived(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: 'Invitations',
      one: 'Invitation',
    );
    return '$_temp0';
  }

  @override
  String statContacts(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: 'contacts',
      one: 'contact',
    );
    return '$_temp0';
  }

  @override
  String get statOverdue => 'overdue';

  @override
  String get statUpcoming => 'upcoming';

  @override
  String get didTheyHappen => 'Did they happen?';

  @override
  String get toReconnect => 'Keep in touch';

  @override
  String seeAllN(int n) {
    return 'See all ($n)';
  }

  @override
  String get addSeeSoon => 'Add someone to see soon';

  @override
  String get allUpToDate => 'All caught up 🎉';

  @override
  String get allUpToDateMessage =>
      'Nobody to catch up with right now. Want to see someone anyway? Add them with the + button.';

  @override
  String get birthdaysThisWeek => 'Birthdays this week';

  @override
  String inNDays(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: 'in $n days',
      one: 'tomorrow',
    );
    return '$_temp0';
  }

  @override
  String nYearsOld(int n) {
    return '$n years old';
  }

  @override
  String get nextRdvs => 'Upcoming events';

  @override
  String get noRdvPlanned => 'No events planned';

  @override
  String get noRdvPlannedMessage =>
      'Plan a moment with someone you want to see again.';

  @override
  String get plan => 'Plan';

  @override
  String moreRdvs(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '+ $n more planned events',
      one: '+ 1 more planned event',
    );
    return '$_temp0';
  }

  @override
  String get welcomeTitle => 'Welcome to SeeU';

  @override
  String get welcomeMessage =>
      'Add the people you want to see regularly, pick a frequency, and let the app remind you when it\'s time to catch up.';

  @override
  String get addFirstContact => 'Add my first contact';

  @override
  String birthdayOf(String name) {
    return '🎂 It\'s $name\'s birthday!';
  }

  @override
  String turnsToday(int n) {
    return 'Turns $n today ·';
  }

  @override
  String get wishThem => 'Remember to wish them.';

  @override
  String get sendMessage => 'Send a message';

  @override
  String get seen => 'Seen';

  @override
  String removedFromList(String name) {
    return '$name removed from the list';
  }

  @override
  String get backToHome => 'Back to home';

  @override
  String get rdvGeneric => 'Event';

  @override
  String get deleteRdvTitle => 'Delete this event?';

  @override
  String get deleteRdvShared =>
      'It will only be deleted for you (your friends keep theirs), and your photos will disappear from the shared gallery. This can\'t be undone.';

  @override
  String get deleteRdvPrivate =>
      'Its photos will be deleted. This can\'t be undone.';

  @override
  String get rdvDeleted => 'Event deleted';

  @override
  String get didItHappen => 'Did this event happen?';

  @override
  String get sharedRdvInfo =>
      'Shared event: date, place, title and status are the same for everyone. Your notes stay private.';

  @override
  String get participants => 'Participants';

  @override
  String get noParticipants => 'No participants.';

  @override
  String get addToCalendar => 'Add to calendar';

  @override
  String get sharedPhotos => 'Shared photos';

  @override
  String get photos => 'Photos';

  @override
  String get photosEmptyShared =>
      'Add photos of this moment: every participant will see them.';

  @override
  String get photosEmptyPrivate => 'Add photos of this moment.';

  @override
  String get deleteRdv => 'Delete event';

  @override
  String get invitedByFriend => 'Invitation from a SeeU friend';

  @override
  String proposedBy(String name) {
    return '$name invited you to this event';
  }

  @override
  String get rsvpPendingHelp =>
      'Maybe: it\'s in your agenda, but your friend doesn\'t know yet whether you\'re coming.';

  @override
  String get rsvpAcceptedHelp =>
      'You accepted. Once confirmed, your period with this contact starts over.';

  @override
  String get rsvpDeclinedHelp =>
      'You declined: it no longer shows in your lists.';

  @override
  String get sharing => 'Sharing';

  @override
  String get sharingHelp =>
      'If your friend accepts, you both have the event. Once confirmed, each of your periods starts over, and photos are shared.';

  @override
  String get proposedThisRdv => 'Invited you to this event';

  @override
  String get friendNotInvited => 'SeeU friend · not invited yet';

  @override
  String get send => 'Send';

  @override
  String invitationSentTo(String name) {
    return 'Invitation sent to $name';
  }

  @override
  String get invitationPending => 'Invitation sent · pending';

  @override
  String get invitationCancelled => 'Invitation cancelled';

  @override
  String get acceptedShared => 'Accepted · shared event';

  @override
  String get declinedInvitation => 'Declined the invitation';

  @override
  String get resend => 'Resend';

  @override
  String get editRdv => 'Edit event';

  @override
  String get chooseOneContact => 'Choose at least one contact.';

  @override
  String get rdvUpdated => 'Event updated';

  @override
  String get meetingRecorded => 'Meetup saved';

  @override
  String get rdvPlanned => 'Event planned';

  @override
  String get inviteSendFailed =>
      'An invitation couldn\'t be sent: try again from the event.';

  @override
  String invitationsSentN(int n) {
    return 'Invitations sent to $n friends';
  }

  @override
  String get titleExample => 'E.g. Lunch, coffee, video call…';

  @override
  String get saveChanges => 'Save changes';

  @override
  String get planTheRdv => 'Plan the event';

  @override
  String get date => 'Date';

  @override
  String get time => 'Time';

  @override
  String get titleOptional => 'Title (optional)';

  @override
  String get placeOptional => 'Place';

  @override
  String get placeHint => 'Café, address, video call…';

  @override
  String get notesOptional => 'Notes';

  @override
  String get notesPrivateHint => 'Always private, even if the event is shared.';

  @override
  String get notesRdvHint => 'Topics, things not to forget…';

  @override
  String get status => 'Status';

  @override
  String get statusHintDone =>
      'The participants\' last meetup date will be updated.';

  @override
  String get statusHintCancelled => 'It stays in the history as cancelled.';

  @override
  String get statusHintPlanned =>
      'You\'ll get a reminder before, then you can confirm it.';

  @override
  String get alreadyHappened => 'This event already happened';

  @override
  String get alreadyHappenedHelp =>
      'Check to record a past meetup: it goes straight to the history and resets the participants\' counter.';

  @override
  String sendTo(String names) {
    return 'Send to $names';
  }

  @override
  String get shareOffHelp =>
      'The event stays with you only. You can send it later from its page.';

  @override
  String get shareDoneHelp =>
      'Your friend will receive this meetup: if they accept, their period resets and you share photos.';

  @override
  String get sharePlannedHelp =>
      'Your friend gets an invitation: if they accept, you both have the event and a shared photo gallery. Your notes stay private.';

  @override
  String get photosAfterSave => 'You can add photos once the event is saved.';

  @override
  String get kindDueDigest => 'Contacts to catch up with';

  @override
  String get kindBirthday => 'Birthday';

  @override
  String get kindRdvReminder => 'Event reminder';

  @override
  String get kindRdvFollowup => 'Event follow-up';

  @override
  String get kindFriendRequest => 'Friend request';

  @override
  String get kindFriendAccept => 'Friend accepted';

  @override
  String get kindRdvInvite => 'Event invitation';

  @override
  String get kindRdvResponse => 'Invitation answer';

  @override
  String get kindRdvChange => 'Shared event changed';

  @override
  String get kindWave => 'Let\'s meet';

  @override
  String get kindTest => 'Test';

  @override
  String get privacyFooter =>
      'SeeU · Your data stays private: only the events you send to a friend are shared with them.';

  @override
  String get profileUpdated => 'Profile updated';

  @override
  String get profile => 'Profile';

  @override
  String get yourFirstName => 'Your first name';

  @override
  String get birthDateFriendsHint =>
      'Only visible to your SeeU friends: their contact card for you fills itself in.';

  @override
  String get shareMyHandle => 'Share my @';

  @override
  String get emailNeverShown =>
      'Never shown to other users before they\'re your friends';

  @override
  String get timezone => 'Time zone';

  @override
  String get timezoneHint => 'Detected automatically, used for reminder times';

  @override
  String get pushDisabledDevice => 'Notifications turned off on this device';

  @override
  String get pushEnabledDevice => 'Notifications turned on on this device';

  @override
  String get pushPermissionDenied =>
      'Permission denied: allow notifications in the device settings.';

  @override
  String get testSent => 'Test notification sent';

  @override
  String get pushUnsupported =>
      'Push notifications aren\'t available on this version; reminders will go by email.';

  @override
  String get pushBlockedSettings =>
      'Notifications blocked: allow them in your phone settings.';

  @override
  String get pushOnDevice => 'On for this device';

  @override
  String get disable => 'Turn off';

  @override
  String get pushOffDevice => 'Off on this device';

  @override
  String get notifications => 'Notifications';

  @override
  String get pushReminders => 'Push reminders';

  @override
  String get pushRemindersSub => 'On every device where you turned them on';

  @override
  String get emailReminders => 'Email reminders';

  @override
  String get emailRemindersSub =>
      'Used when no device has push notifications on';

  @override
  String get dailyHour => 'Daily reminder time';

  @override
  String get dailyHourHint =>
      'A single daily summary of contacts to catch up with';

  @override
  String get notifyLead => 'Notify';

  @override
  String get leadSameDay => 'On the due date';

  @override
  String leadDays(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n days before',
      one: '1 day before',
    );
    return '$_temp0';
  }

  @override
  String leadWeeks(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n weeks before',
      one: '1 week before',
    );
    return '$_temp0';
  }

  @override
  String get rdvReminderLead => 'Reminder before an event';

  @override
  String leadMinutes(int n) {
    return '$n minutes before';
  }

  @override
  String leadHours(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n hours before',
      one: '1 hour before',
    );
    return '$_temp0';
  }

  @override
  String get leadEve => 'The day before (24 h)';

  @override
  String get sendTestNotification => 'Send a test notification';

  @override
  String get lastNotifications => 'Latest notifications';

  @override
  String get noNotificationsYet => 'No notifications sent yet.';

  @override
  String get channelNone => 'none';

  @override
  String get application => 'App';

  @override
  String get version => 'Version';

  @override
  String get exportSubject => 'SeeU export';

  @override
  String get data => 'Data';

  @override
  String get importFromPhoneLong => 'Import contacts from the phone';

  @override
  String get importFromPhoneSub =>
      'From your address book, reviewing each contact.';

  @override
  String get exportData => 'Export my data';

  @override
  String get exportDataSub =>
      'Profile, contacts, events and the list of photos.';

  @override
  String get deleteAccountTitle => 'Permanently delete your account?';

  @override
  String get deleteAccountMessage =>
      'All your contacts, events and photos will be erased. This can\'t be undone.';

  @override
  String get deleteMyAccount => 'Delete my account';

  @override
  String get accountDeleted => 'Account deleted';

  @override
  String get account => 'Account';

  @override
  String get changePassword => 'Change password';

  @override
  String get passwordsNoMatch => 'The passwords don\'t match.';

  @override
  String get confirm => 'Confirm';

  @override
  String get visPrivate => 'Private';

  @override
  String get visContacts => 'Friends';

  @override
  String get visPublic => 'Public';

  @override
  String eventBy(String name) {
    return '$name\'s event';
  }

  @override
  String get sponsored => 'Sponsored';

  @override
  String get dateToChoose => 'Date to be confirmed';

  @override
  String get byYou => 'By you';

  @override
  String nGoing(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n going',
      one: '1 going',
      zero: 'Nobody yet',
    );
    return '$_temp0';
  }

  @override
  String get youreGoing => 'You\'re going';

  @override
  String get homeAgenda => 'My agenda';

  @override
  String get homeFriends => 'Friends';

  @override
  String get homeExplore => 'Explore';

  @override
  String get exploreIntro =>
      'Upcoming public events: concerts, outings, meetups… Join the ones you like.';

  @override
  String get friendsFeedIntro =>
      'Events your friends open to all their friends. You can join them directly.';

  @override
  String get exploreEmptyTitle => 'No public events yet';

  @override
  String get exploreEmptyMessage =>
      'Come back soon: events open to everyone will show up here.';

  @override
  String get friendsFeedEmptyTitle => 'Nothing planned with friends';

  @override
  String get friendsFeedEmptyMessage =>
      'When a friend creates a “Friends” event, it shows up here. Start your own!';

  @override
  String get createFriendsEvent => 'Create a friends event';

  @override
  String get loadMore => 'Load more';

  @override
  String get exploreSearchHint => 'Search (title, place, @organizer)';

  @override
  String get slotsAtLeastTwo => 'Suggest at least two different timeslots.';

  @override
  String get proposeSlots => 'Suggest these timeslots';

  @override
  String get whoCanSee => 'Who can see it?';

  @override
  String get memberEditHint =>
      'You\'re taking part in this event: only the organizer can change the date or place, or cancel it. Your notes, contacts and status are yours.';

  @override
  String get withWhomOptional => 'With whom?';

  @override
  String get withWhomHint =>
      'Your contacts who are coming: their counter starts over once the event has happened.';

  @override
  String get oneDate => 'One date';

  @override
  String get severalSlots => 'Several timeslots';

  @override
  String get descriptionLabel => 'Description';

  @override
  String get descriptionHint => 'Visible to everyone who can see the event.';

  @override
  String get descriptionPlaceholder => 'Plan, what to bring…';

  @override
  String get statusHintCancelledAll =>
      'The event is cancelled for every participant.';

  @override
  String get shareSlotsHelp =>
      'Your friends get the timeslots and share their availability. You then pick the date.';

  @override
  String get contactsBroadcastHint =>
      'All your SeeU friends will be notified and can join.';

  @override
  String get publicPhotosHint =>
      'Public event: only you can post announcements and photos.';

  @override
  String get publicReserved => 'Only for verified organizers for now.';

  @override
  String get visPrivateHelp =>
      'Default. Only the people you invite; never on your profile or in Explore.';

  @override
  String get visContactsHelp => 'All your SeeU friends see it and can join.';

  @override
  String get visPublicHelp =>
      'Anyone can see and join it without an invitation, including from your public profile.';

  @override
  String get slotsLabel => 'Suggested timeslots';

  @override
  String get slotsHint =>
      'Each participant says if they\'re available; then you pick the best timeslot.';

  @override
  String get addSlot => 'Add a timeslot';

  @override
  String get slotsPollTitle => 'When are you available?';

  @override
  String get slotsPollHelp =>
      'For each timeslot: ✓ available, ? maybe, ✗ not available.';

  @override
  String get slotYes => 'Available';

  @override
  String get slotMaybe => 'Maybe';

  @override
  String get slotNo => 'Not available';

  @override
  String get slotMaybeShort => 'maybe';

  @override
  String slotCounts(int nYes, int nMaybe) {
    return '$nYes available · $nMaybe maybe';
  }

  @override
  String get choose => 'Choose';

  @override
  String chooseSlotTitle(String when) {
    return 'Set the date to $when?';
  }

  @override
  String get chooseSlotMessage =>
      'Voting ends and every participant is told the chosen date.';

  @override
  String get chooseThisSlot => 'Choose this timeslot';

  @override
  String get slotChosen => 'Date set, participants have been notified';

  @override
  String get slotsNoVotes => 'No answers yet';

  @override
  String get bestSlot => 'Best timeslot';

  @override
  String get bestSlotsTie => 'Best timeslots (tied)';

  @override
  String get slotsWaitOrganizer =>
      'Your guests will share their availability. Then you pick the date.';

  @override
  String get slotsWaitMember =>
      'Share your availability: the organizer will then pick the date.';

  @override
  String get slotsOrganizerDecides => 'The organizer will pick the final date.';

  @override
  String get eventMuted => 'Notifications for this event muted';

  @override
  String get eventUnmuted => 'Notifications for this event turned back on';

  @override
  String personMuted(String name) {
    return '$name\'s events and messages muted';
  }

  @override
  String personUnmuted(String name) {
    return '$name is no longer muted';
  }

  @override
  String blockTitle(String name) {
    return 'Block $name?';
  }

  @override
  String get blockMessage =>
      'You\'ll no longer be friends, you won\'t see each other\'s events or messages, and you won\'t be able to find or invite each other. You can unblock them in Settings.';

  @override
  String get block => 'Block';

  @override
  String blocked(String name) {
    return '$name is blocked';
  }

  @override
  String mutePerson(String name) {
    return 'Mute $name\'s events';
  }

  @override
  String unmutePerson(String name) {
    return 'Unmute $name';
  }

  @override
  String blockName(String name) {
    return 'Block $name';
  }

  @override
  String get announcements => 'Announcements';

  @override
  String get chat => 'Chat';

  @override
  String get announceEmptyOrganizer =>
      'Post announcements: every confirmed participant will be notified.';

  @override
  String get announceEmpty => 'No announcement from the organizer yet.';

  @override
  String get chatEmpty => 'No messages yet. Start the conversation!';

  @override
  String get openAnnouncements => 'See announcements';

  @override
  String get openChat => 'Open the chat';

  @override
  String nNew(int n) {
    return '$n new';
  }

  @override
  String get deleteMessage => 'Delete message';

  @override
  String get announceHint => 'An announcement for participants…';

  @override
  String get messageHint => 'Your message…';

  @override
  String get announceReadOnly =>
      'Only the organizer posts here. You\'re notified of each announcement if you\'re going.';

  @override
  String get chatJoinToPost => 'Join the event to write.';

  @override
  String get moreActions => 'More actions';

  @override
  String get muteEvent => 'Mute this event';

  @override
  String get unmuteEvent => 'Unmute this event';

  @override
  String get joinedToast => 'Great, you\'re going!';

  @override
  String get notGoingToast => 'Got it, you\'re not going';

  @override
  String organizedBy(String name) {
    return 'Organized by $name';
  }

  @override
  String get eventCancelledInfo => 'This event was cancelled by the organizer.';

  @override
  String get joinToVote => 'Join it to share your availability';

  @override
  String get areYouComing => 'Are you coming?';

  @override
  String get joinPublicHint =>
      '“Maybe” adds it to your agenda without commitment. You\'ll get the organizer\'s announcements if you\'re going.';

  @override
  String get joinFriendsHint =>
      'The organizer is notified when you\'re going. “Maybe” adds it to your agenda without commitment.';

  @override
  String get moderationTitle => 'Muted and blocked';

  @override
  String get moderationIntro =>
      'Muting turns off notifications and hides events from the feeds. Blocking cuts all contact with the person.';

  @override
  String get mutedPeopleAndEvents => 'Muted people and events';

  @override
  String get nothingMuted => 'Nothing muted.';

  @override
  String get eventsMuted => 'events and messages muted';

  @override
  String get unmute => 'Unmute';

  @override
  String get blockedPeople => 'Blocked people';

  @override
  String get nobodyBlocked => 'Nobody is blocked.';

  @override
  String get unblock => 'Unblock';

  @override
  String unblocked(String name) {
    return '$name is unblocked';
  }

  @override
  String get unblockHint =>
      'Unblocking doesn\'t restore the friendship: you\'ll need to send a new request.';

  @override
  String get mutedAndBlocked => 'Muted and blocked';

  @override
  String get mutedAndBlockedSub => 'People and events you muted or blocked.';

  @override
  String get leaveEventTitle => 'Remove this event from your agenda?';

  @override
  String get leaveEventMessage =>
      'You\'ll no longer take part and your photos will disappear from the shared gallery. You can join again if it\'s still visible.';

  @override
  String get removeFromAgenda => 'Remove from my agenda';

  @override
  String get myContactsInEvent => 'My contacts';

  @override
  String get photosEmptyPublicMember =>
      'The organizer will share the event\'s photos here.';

  @override
  String get you => 'You';

  @override
  String get organizer => 'Organizer';

  @override
  String andNMore(int n) {
    return 'and $n more';
  }

  @override
  String get kindEventNew => 'New friends event';

  @override
  String get kindEventJoin => 'Someone joined your event';

  @override
  String get kindEventMessage => 'Event message';

  @override
  String get kindEventAnnouncement => 'Event announcement';

  @override
  String get deleteRdvOrganizerPlanned =>
      'You\'re the organizer: the event will be cancelled for every participant (they\'ll be notified), then removed from your agenda.';

  @override
  String get availabilitySaved => 'Availability saved';

  @override
  String get availabilitySentGoing =>
      'Availability sent: you\'re marked as going';

  @override
  String get availabilitySentDeclined =>
      'You declined the event, the organizer has been notified';

  @override
  String get confirmAvailabilityTitle => 'Send your availability?';

  @override
  String unansweredAsMaybe(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n timeslots without an answer will count as “maybe”.',
      one: '1 timeslot without an answer will count as “maybe”.',
    );
    return '$_temp0';
  }

  @override
  String get confirmAndDecline => 'Decline the event';

  @override
  String get confirmAvailability => 'Confirm my availability';

  @override
  String get leaveWithoutSending => 'Leave without sending';

  @override
  String get outcomeGoing =>
      'You\'re available at least once: you\'ll be marked as going and the organizer will be notified.';

  @override
  String get outcomeDeclined =>
      'No timeslot works for you: the event will be declined and the organizer notified.';

  @override
  String get outcomeMaybe =>
      'Nothing certain yet: the event stays “maybe”, without notifying the organizer.';

  @override
  String get yourAnswer => 'Your answer:';

  @override
  String get availabilitySent => 'Availability sent';

  @override
  String get notSentYet => 'not sent';

  @override
  String get severalSlotsProposed => 'Several timeslots suggested';

  @override
  String get giveAvailability => 'Share my availability';

  @override
  String get slotsInviteHint => 'Open the event to answer slot by slot.';

  @override
  String get guestsCanInvite => 'Guests can invite other people';

  @override
  String get guestsCanInviteHelp =>
      'Otherwise only you can add participants or share an invitation link.';

  @override
  String blockContactDeleted(String name) {
    return 'Your contact “$name” will be deleted too: no more catch-up reminders.';
  }

  @override
  String blockedAndDeleted(String name) {
    return '$name is blocked and their contact deleted';
  }

  @override
  String get demoAds => 'Demo ads';

  @override
  String get demoAdsHelp =>
      'Shows fake partners and ads to judge how they fit (development mode).';

  @override
  String get adCta => 'Learn more';

  @override
  String get earlierMessages => 'Earlier messages';

  @override
  String get tagPersonal => '(personal)';

  @override
  String get tagShared => '(shared)';

  @override
  String get titleRequired => 'Give the event a title';

  @override
  String get descriptionHintAll => 'Visible to every participant.';

  @override
  String get editFrequency => 'Change frequency';

  @override
  String frequencySheetSub(String name) {
    return 'How often do you want to see $name?';
  }

  @override
  String get frequencyUpdated => 'Frequency updated';

  @override
  String get organizedByYou => 'Organized by you';

  @override
  String get youAreGuest => 'Guest';

  @override
  String get filterMine => 'Organized by you';

  @override
  String get filterInvited => 'Invitations';

  @override
  String get noMineUpcoming => 'No events organized by you.';

  @override
  String get noInvitedUpcoming => 'No upcoming invitations.';

  @override
  String get notOnSeeu => 'Not on SeeU';

  @override
  String notOnSeeuAddedBy(String name) {
    return 'Not on SeeU · added by $name';
  }

  @override
  String get memberPending => 'To be confirmed';

  @override
  String get inviteFriend => 'Invite';

  @override
  String get peopleLegend =>
      'Grey icon: no SeeU account. Only SeeU friends get the invitation and see the chat and photos.';

  @override
  String get leftEvent => 'Left the event';

  @override
  String get reinvite => 'Invite again';

  @override
  String get phaseUpcoming => 'Planned';

  @override
  String get phaseNow => 'Happening';

  @override
  String get phasePast => 'Past';

  @override
  String get keepInTouchHelp =>
      'Reminders based on how often you want to see each contact. Nothing is planned yet: plan an event, or note that you\'ve met.';

  @override
  String get usernameFixed =>
      'Your username can\'t be changed: it\'s how your friends find you.';

  @override
  String get slotsPollHelpOrganizer =>
      'You proposed these slots, so you count as available for each. Here are the participants\' answers.';

  @override
  String get slotNoAnswerYet => 'No answers yet';

  @override
  String slotYesCount(int n) {
    return '$n available';
  }

  @override
  String slotMaybeCount(int n) {
    return '$n maybe';
  }

  @override
  String slotNoCount(int n) {
    return '$n not available';
  }

  @override
  String get slotsOrganizerOnlyFree =>
      'Only propose slots you\'re free for: you count as available on each of them.';

  @override
  String findContactOnSeeu(String name) {
    return '$name on SeeU';
  }

  @override
  String findContactOnSeeuSub(String name) {
    return 'Search their @username: once the request is accepted, $name\'s card gets linked and your upcoming events with them are shared.';
  }

  @override
  String get friendRequestPending => 'SeeU friend request sent · waiting';

  @override
  String friendRequestPendingHelp(String name) {
    return 'As soon as $name accepts, the card gets linked and your upcoming events are shared.';
  }

  @override
  String get cancelRequest => 'Cancel request';

  @override
  String get findOnSeeu => 'Not friends yet: search their @username';

  @override
  String get avatarHint => 'Visible to your friends and people in your events.';

  @override
  String get avatarUpdated => 'Profile picture updated';

  @override
  String get avatarRemoved => 'Profile picture removed';

  @override
  String get errBadLink =>
      'This link isn\'t valid (e.g. www.example.com or example.com/page).';

  @override
  String get linkLabel => 'Link';

  @override
  String get linkHint => 'Tickets, menu, event page…';

  @override
  String get placeSearchHint => 'Bar, restaurant, address… or free text';

  @override
  String get placeFreeTextHint => 'Not listed? Just keep your own text.';

  @override
  String get placeSearchFailed =>
      'Place search unavailable: your text will be kept as is.';

  @override
  String get openInMaps => 'Directions';

  @override
  String get historyMap => 'Map';

  @override
  String get historyMapEmpty =>
      'Events whose place was picked from the search will show up here.';

  @override
  String get openEvent => 'Open the event';

  @override
  String get welcomeFriendsTitle => 'Your SeeU friends';

  @override
  String welcomeFriendsMessage(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other:
          'You have $n SeeU friends without a contact card: set them up so SeeU reminds you to see them.',
      one: 'You have 1 SeeU friend without a contact card: set them up so SeeU reminds you to see them.',
    );
    return '$_temp0';
  }

  @override
  String get quickHowOften => 'How often?';

  @override
  String get quickCategory => 'Category';

  @override
  String get moreOptions => 'More options';

  @override
  String get associate => 'Add';

  @override
  String friendNowContact(String name) {
    return '$name is now in your contacts';
  }

  @override
  String get contactLinkHint =>
      'Optional. Linked to their SeeU account, you can share events and photos.';

  @override
  String get contactLinkSheetSub =>
      'One of your SeeU friends, or search their @username: the friend request is sent when you save.';

  @override
  String get orFindByUsername => 'Not friends yet? Search their @username';

  @override
  String get requestSentOnSave => 'request sent when you save';

  @override
  String get clearField => 'Clear';

  @override
  String get placeAtMine => 'At my place';

  @override
  String get placeVideo => 'Video call';

  @override
  String get placeTbd => 'Place to be decided';

  @override
  String placeUseText(String text) {
    return 'Use “$text”';
  }

  @override
  String get placeUseTextSub => 'As is, without address or map';

  @override
  String get requestAlreadySentLinked =>
      'request already sent: it will be tied to this contact';

  @override
  String get requestReceivedAcceptOnSave =>
      'sent you a request: accepted when you save';

  @override
  String get requestPendingShort => 'Request sent';

  @override
  String get requestReceivedShort => 'Asked you';

  @override
  String get seeuFriendShort => 'SeeU friend';

  @override
  String get prevWeek => 'Previous week';

  @override
  String get nextWeek => 'Next week';

  @override
  String get calendarMonth => 'Month';

  @override
  String get calendarWeek => 'Week';

  @override
  String get nothingThatDay => 'Nothing planned that day.';

  @override
  String nEventsHere(int n) {
    return '$n events here';
  }

  @override
  String get tabLink => 'Link';

  @override
  String get tabCreate => 'Create';

  @override
  String get noContactToLink => 'No free contact to link: create one.';

  @override
  String get searchContactToLink => 'Search my contacts…';

  @override
  String get noSuggestionSearch => 'No suggestion: search the contact to link.';

  @override
  String get link => 'Link';

  @override
  String get fullForm => 'Full form';

  @override
  String get createContactShort => 'Create';

  @override
  String get friendsToAssociate => 'SeeU friends to set up';

  @override
  String get friendsToAssociateHelp =>
      'Link each one to one of your contacts, or create a card: SeeU will remind you to see them, and you\'ll share events and photos.';

  @override
  String get friendVsContactTitle => 'Contact or SeeU friend?';

  @override
  String get helpContactTitle => 'Contact';

  @override
  String get helpContactText =>
      'A private card, just for you: how often you want to see them, your notes, their details. They don\'t need SeeU.';

  @override
  String get helpFriendTitle => 'SeeU friend';

  @override
  String get helpFriendText =>
      'Someone on SeeU you\'re friends with (via their @username): you can invite them and share events, chats and photos. Marked with the 🤝 icon.';

  @override
  String get helpLinkTitle => 'Both, linked';

  @override
  String get helpLinkText =>
      'Link a contact\'s card to their SeeU account: you keep your reminders and notes, and your events with them are shared.';

  @override
  String contactFromFriendBanner(String name) {
    return 'Card linked to your SeeU friend $name: you\'ll share events and photos, and their profile picture is used.';
  }

  @override
  String get manageContacts => 'Manage contacts';

  @override
  String get quickBirthday => 'Birthday';

  @override
  String get optionalShort => 'Optional';

  @override
  String get toFixTitle => 'To be scheduled';

  @override
  String get toFixHelp =>
      'Date not chosen yet: answer the slots, then the organizer sets the date.';

  @override
  String answeredCount(int n, int nTotal) {
    return '$n/$nTotal answered';
  }

  @override
  String get bestShort => 'Best:';

  @override
  String yourTurnToAnswer(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: 'Your turn to answer · $n slots',
      one: 'Your turn to answer · 1 slot',
    );
    return '$_temp0';
  }

  @override
  String availabilitySentShort(int nYes, int nMaybe) {
    return 'Availability sent · $nYes yes, $nMaybe maybe';
  }

  @override
  String nSlots(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n slots',
      one: '1 slot',
    );
    return '$_temp0';
  }

  @override
  String get proposedSlotsThatDay => 'Proposed slots that day';

  @override
  String get youProposed => 'You proposed';

  @override
  String get notAnswered => 'Not answered';

  @override
  String heldDayWarning(String title, String time) {
    return 'You\'re available that day for a slot of “$title” ($time), whose date isn\'t set yet.';
  }

  @override
  String get legendFixed => 'date set';

  @override
  String get legendProposed => 'proposed slot (date to choose)';

  @override
  String get waitingForOrganizer => 'Waiting for the organizer to set the date';

  @override
  String get waitingForAnswers => 'Waiting for answers';

  @override
  String get yourTurnToChoose => 'Your turn to pick the date';

  @override
  String get yourAnswerShort => 'Your answer:';

  @override
  String dateConfirmedBy(String name) {
    return 'Date to be confirmed by $name';
  }

  @override
  String get dateYouSet => 'You set the date';

  @override
  String get proposedSlot => 'Proposed slot';

  @override
  String get keyboardDone => 'Done';

  @override
  String get messageShort => 'Message';

  @override
  String get addPeople => 'Add people';

  @override
  String get addPeopleSub => 'From your contacts';

  @override
  String get addPeopleHelp =>
      'Your SeeU friends get an invitation. The others show up to participants as “Not on SeeU”.';

  @override
  String addNPeople(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: 'Add $n people',
      one: 'Add 1 person',
    );
    return '$_temp0';
  }

  @override
  String peopleAdded(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n people added',
      one: '1 person added',
    );
    return '$_temp0';
  }

  @override
  String get myNotes => 'My notes';

  @override
  String get notesOnlyYou =>
      'Only you can see them, even if the event is shared.';

  @override
  String get addNote => 'Add a note';

  @override
  String get noReminder => 'No recurring reminder';

  @override
  String get noReminderShort => 'No reminder';

  @override
  String get freqNever => 'No reminder';

  @override
  String get noReminderHelp =>
      'No reminder: this contact will never show up in “Keep in touch”.';

  @override
  String get addAsFriend => 'Add as SeeU friend';

  @override
  String get friendRequestSentShort => 'Request sent';

  @override
  String get inviteWithLink => 'Invite with a link';

  @override
  String get inviteLinkShort => 'Invite link';

  @override
  String get inviteWithLinkHelp =>
      'Create a link to send by WhatsApp, Messenger, text… to people who aren\'t (yet) your SeeU friends.';

  @override
  String get linkAnyoneTitle => 'Anyone with this link can join the event';

  @override
  String get linkAnyoneBody =>
      'Even without being your SeeU friend. Only send it to people you want to invite: if it gets passed around, disable it or create a new one.';

  @override
  String get createLink => 'Create the invitation link';

  @override
  String get newLink => 'New link';

  @override
  String get newLinkHelp =>
      'A new link replaces the old one, which stops working. People who already joined stay.';

  @override
  String get linkRenewed => 'New link created: the old one no longer works';

  @override
  String get disableLink => 'Disable';

  @override
  String get disableLinkTitle => 'Disable the link?';

  @override
  String get disableLinkMessage =>
      'Your link will no longer let people join. People who already joined stay.';

  @override
  String get disableLinkMessageOrganizer =>
      'Every link to this event (also those shared by guests) will stop letting people join. People who already joined stay.';

  @override
  String get linkDisabled => 'Link disabled';

  @override
  String shareInviteText(String title, String link) {
    return 'You\'re invited to “$title” on SeeU: $link';
  }

  @override
  String get linkInvalidTitle => 'Invalid invitation link';

  @override
  String invitedByLinkOf(String name) {
    return '$name invites you with a link';
  }

  @override
  String get imGoing => 'I\'m going';

  @override
  String joinByLinkHint(String name) {
    return '$name will be told. You\'ll find the event in your agenda.';
  }

  @override
  String get yourOwnEvent => 'This is your event.';

  @override
  String get removedFromEventInfo =>
      'The organizer removed you from this event: this link no longer lets you join.';

  @override
  String get errLinkInvalid => 'This invitation link no longer works.';

  @override
  String get errRemovedFromEvent =>
      'The organizer removed you from this event.';

  @override
  String get joinedViaLink => 'Came with the link';

  @override
  String joinedViaLinkOf(String name) {
    return 'Came with $name\'s link';
  }

  @override
  String get seeProfile => 'See profile';

  @override
  String get removeFromEvent => 'Remove from the event';

  @override
  String removeFromEventTitle(String name) {
    return 'Remove $name?';
  }

  @override
  String get removeFromEventMessage =>
      'This person will no longer be part of the event and can\'t come back with a link. You can invite them again yourself.';

  @override
  String removedFromEventToast(String name) {
    return '$name is no longer part of the event';
  }

  @override
  String get withWhomPrivateHint =>
      'Nobody yet? Once it\'s created, you can share an invitation link.';

  @override
  String get guestsCanInviteOnHelp =>
      'By inviting their SeeU friends, or with an invitation link.';

  @override
  String publicProfileOffInfo2(String username) {
    return 'Off: no web page and no link. People can add you from the SeeU app by searching @$username.';
  }

  @override
  String get friendCityHelp =>
      'The one on their SeeU account, if they share it with friends.';

  @override
  String get friendNoCity => 'No city given';

  @override
  String get friendNoCard => 'SeeU friend, no card';

  @override
  String get groupFriendsNoCard => 'SeeU friends without a card';

  @override
  String get copied => 'Copied';

  @override
  String get withWhomEmptyPrivate =>
      'Nobody to add yet: once the event is created, you can invite people with a link.';

  @override
  String get withWhomEmptyFriends =>
      'Your SeeU friends will see it and can join. You can also invite people with a link.';

  @override
  String get adSee => 'See';

  @override
  String get adCatCafe => 'Café';

  @override
  String get adCatBar => 'Bar';

  @override
  String get adCatParty => 'Party';

  @override
  String get adCatRestaurant => 'Restaurant';

  @override
  String get adCatActivity => 'Activity';

  @override
  String get adCatCulture => 'Culture';

  @override
  String get adCatOther => 'Other';

  @override
  String get partnersTitle => 'Partner places';

  @override
  String get partnersCityHint => 'Search for a city';

  @override
  String get partnersAroundMe => 'Around me';

  @override
  String partnersNoneIn(String city) {
    return 'No partners in $city yet';
  }

  @override
  String get partnersNoneHere => 'No partners around here yet';

  @override
  String get partnersTryCity => 'Search for another city at the top.';

  @override
  String get partnersNoLocation => 'Location unavailable: search for a city.';

  @override
  String get partnerCreateRdv => 'Plan an event here';

  @override
  String get partnerPickPlace => 'Choose this place';

  @override
  String get partnerDirections => 'Directions';

  @override
  String get partnerWebsite => 'Website';

  @override
  String get partnerCall => 'Call';

  @override
  String get adPrivacyChoices => 'Ad choices';

  @override
  String get adPrivacyChoicesSub => 'Change your consent to personalized ads';

  @override
  String get houseAdTitle => 'Your place here?';

  @override
  String get houseAdBody =>
      'Café, bar, party… Show your place to SeeU users nearby.';

  @override
  String get houseAdShort => 'Become a SeeU partner';

  @override
  String autoTitleWith(String names) {
    return 'Meetup with $names';
  }

  @override
  String autoTitleWithMore(String names, int n) {
    return 'Meetup with $names and $n others';
  }

  @override
  String autoTitleAt(String place) {
    return 'Meetup at $place';
  }

  @override
  String get autoTitleAtMine => 'Meetup at my place';

  @override
  String get autoTitleDefault => 'Meetup';

  @override
  String get formCheckBelow =>
      'Date, title, place: check the details, then confirm.';

  @override
  String get publicProfileTitle => 'Public profile & sharing';

  @override
  String get publicProfileRowSub =>
      'Your link, what others see, your public events';

  @override
  String get myProfileLink => 'Your profile link';

  @override
  String get myProfileLinkHelp =>
      'Share it on Instagram, WhatsApp, Messenger… It opens your profile in SeeU, or offers to install the app.';

  @override
  String get copyLink => 'Copy link';

  @override
  String get copy => 'Copy';

  @override
  String copyMyUsername(String username) {
    return 'Copy @$username';
  }

  @override
  String get linkCopied => 'Link copied';

  @override
  String get showQrCode => 'QR code';

  @override
  String get qrCodeTitle => 'Your SeeU QR code';

  @override
  String get qrCodeHelp =>
      'Let people scan it: your profile opens, ready to add you as a friend.';

  @override
  String shareProfileText(String username, String link) {
    return 'Find me on SeeU: @$username\n$link';
  }

  @override
  String get shareMyProfile => 'Share my profile';

  @override
  String get publicProfileToggle => 'Public profile';

  @override
  String get publicProfileToggleSub =>
      'A web page anyone with the link can see, with only the information chosen below.';

  @override
  String get publicProfileOffInfo =>
      'Off: your link still opens SeeU, but there is no public page.';

  @override
  String get publicFieldsTitle => 'Visible information';

  @override
  String get publicFieldAvatar => 'Profile picture';

  @override
  String get publicFieldName => 'Display name';

  @override
  String get publicFieldCity => 'City';

  @override
  String get publicFieldBio => 'Bio';

  @override
  String get publicFieldsHelp =>
      'Your @username is always visible: it\'s the page address. Your email and contacts never are.';

  @override
  String get publicEventsTitle => 'Events shown';

  @override
  String get publicEventsNone => 'None';

  @override
  String get publicEventsSelected => 'Chosen';

  @override
  String get publicEventsAll => 'All';

  @override
  String get publicEventsHelp =>
      'Public events only (organized or joined). Private and friends events never appear.';

  @override
  String get publicEventsPick => 'Events to show';

  @override
  String get noPublicEventsYet =>
      'No upcoming public events, organized or joined.';

  @override
  String get inAppVisibilityTitle => 'In the app';

  @override
  String get inAppVisibilityHelp =>
      'SeeU members always see your name, @username and picture (as in search). Your friends also see your bio and your “Friends” events.';

  @override
  String get friendsSeeCity => 'My friends see my city';

  @override
  String get friendsSeeCitySub =>
      'So you\'re suggested to each other when visiting each other\'s city.';

  @override
  String get previewMyProfile => 'See my profile';

  @override
  String get cityLabel => 'City you live in';

  @override
  String get cityHint => 'Search a city';

  @override
  String get cityHelp => 'Used to suggest who to see when you travel.';

  @override
  String get bioLabel => 'Bio';

  @override
  String get bioHint => 'A few words about you';

  @override
  String get contactCityLabel => 'City';

  @override
  String get contactCityHelp =>
      'Where this person lives: SeeU reminds you when you go there.';

  @override
  String livesIn(String city) {
    return 'Lives in $city';
  }

  @override
  String get userProfileTitle => 'Profile';

  @override
  String get profileNotFound => 'Profile not found';

  @override
  String get profileNotFoundMessage =>
      'This profile doesn\'t exist or is no longer available.';

  @override
  String get requestSentButton => 'Request sent';

  @override
  String get acceptRequest => 'Accept their request';

  @override
  String get alreadyFriends => 'You\'re friends on SeeU';

  @override
  String get addToMyContacts => 'Add to my contacts';

  @override
  String get seeContactCard => 'See their contact card';

  @override
  String mutualFriends(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n mutual friends',
      one: '1 mutual friend',
    );
    return '$_temp0';
  }

  @override
  String get theirEvents => 'Upcoming events';

  @override
  String get noVisibleEvents => 'No visible events for now.';

  @override
  String get thisIsYou => 'This is your profile, as your friends see it.';

  @override
  String get editMyProfile => 'Edit';

  @override
  String get seeSeeuProfile => 'See their SeeU profile';

  @override
  String get roleOrganizer => 'Organizing';

  @override
  String get roleGoing => 'Going';

  @override
  String get report => 'Report';

  @override
  String reportPerson(String name) {
    return 'Report $name';
  }

  @override
  String get reportEvent => 'Report this event';

  @override
  String get reportMessage => 'Report this message';

  @override
  String get reportPhoto => 'Report this photo';

  @override
  String get reportSub =>
      'Your report stays anonymous: the person won\'t know it was you.';

  @override
  String get reportReason => 'Reason';

  @override
  String get reasonSpam => 'Spam or advertising';

  @override
  String get reasonHarassment => 'Harassment or bullying';

  @override
  String get reasonInappropriate => 'Inappropriate content';

  @override
  String get reasonFakeProfile => 'Fake profile';

  @override
  String get reasonOther => 'Other';

  @override
  String get reportComment => 'Comment (optional)';

  @override
  String get reportCommentHint => 'What happened, in a few words';

  @override
  String get reportAlsoBlock => 'Also block this person';

  @override
  String get sendReport => 'Send report';

  @override
  String get reportSent => 'Thank you, our team will review this report.';

  @override
  String get bannedTitle => 'Account suspended';

  @override
  String get bannedMessage =>
      'This SeeU account was suspended for breaking the rules of use. It can no longer be used.';

  @override
  String get bannedHelp =>
      'If you think this is a mistake, contact SeeU support.';

  @override
  String get errAccountBanned => 'This account has been suspended.';

  @override
  String get errForbiddenField => 'This field can\'t be changed.';

  @override
  String get errTooManyReports => 'Too many reports today. Try again tomorrow.';

  @override
  String get errReportTarget =>
      'This content no longer exists or isn\'t visible anymore.';

  @override
  String get errReportSelf => 'You can\'t report yourself.';

  @override
  String pendingProfileBanner(String username) {
    return 'Create your account (or sign in) to find @$username on SeeU.';
  }

  @override
  String get pendingEventBanner =>
      'Create your account (or sign in) to see this event.';

  @override
  String get travelCardTitle => 'You could see them while there';

  @override
  String get travelCardSub => 'They live near this place, far from your home.';

  @override
  String travelRow(String city, String km) {
    return '$city · $km km';
  }

  @override
  String travelFormHint(String name, String city) {
    return '$name lives in $city: you could meet during your stay.';
  }

  @override
  String travelFormHintMany(String name, int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n other people',
      one: '1 other person',
    );
    return '$name and $_temp0 live around there: a chance to meet during your stay.';
  }

  @override
  String get travelSetCity =>
      'Add the city you live in (Settings → Profile) to see who you could meet when travelling.';

  @override
  String get notifyTravel => 'Travel suggestions';

  @override
  String get notifyTravelSub =>
      'A few days before an event far from home: who lives there.';

  @override
  String get kindTravelNearby => 'Travel suggestion';

  @override
  String get showOnProfile => 'Show on my public profile';

  @override
  String get showOnProfileSub =>
      'Shown on your public page (events shown: “Chosen”).';

  @override
  String get showOnProfileSubOff =>
      'Your public profile shows no events for now: Settings → Public profile & sharing.';

  @override
  String get showOnProfileSubAll =>
      'All your public events are already shown on your public profile.';

  @override
  String get shareEvent => 'Share event';

  @override
  String shareEventText(String title, String link) {
    return '$title on SeeU\n$link';
  }

  @override
  String get shareEventFriendsHint =>
      'The link opens for your SeeU friends (“Friends” event).';

  @override
  String get tutoSkip => 'Skip';

  @override
  String get tutoSkipAll => 'Turn off tutorials';

  @override
  String get tutoNext => 'Next';

  @override
  String get tutoGotIt => 'Got it';

  @override
  String get tutoLater => 'Later';

  @override
  String get helpThisPage => 'Help for this page';

  @override
  String get helpNothingHere => 'Nothing in particular to explain here.';

  @override
  String get welcome1Title => 'Stay close to the people who matter';

  @override
  String get welcome1Body =>
      'For each person, choose how often you\'d like to see them: every week, every month, twice a year… Your address book stays private.';

  @override
  String get welcome2Title => 'SeeU gives you a nudge';

  @override
  String get welcome2Body =>
      'When it\'s time, they show up on Home. Plan a meetup or tap “Seen”: the counter starts over. Not now? Snooze it, no guilt.';

  @override
  String get welcome3Title => 'Actually meet up';

  @override
  String get welcome3Body =>
      'Invite your SeeU friends, or anyone with a link. Suggest several times, everyone votes, then chat and share your photos.';

  @override
  String get welcome3Start => 'To start, add the people you want to see:';

  @override
  String get welcomeEventSample => 'Dinner at Marie\'s';

  @override
  String get welcomeDueToday => 'Time to meet';

  @override
  String get welcomeImport => 'Import my contacts';

  @override
  String get welcomeAddByHand => 'Add someone manually';

  @override
  String get tutoInvitedTitle => 'Welcome to SeeU 👋';

  @override
  String get tutoInvitedBody =>
      'Your event is in your agenda. SeeU also helps you see the people you care about often enough: it nudges you when it\'s time.';

  @override
  String get tutoJoinWelcome =>
      'Welcome to SeeU 👋 Just answer the invitation below: that\'s all you need to get started.';

  @override
  String get tutoReplay => 'Replay the tutorial';

  @override
  String get tutoReplaySub =>
      'The intro screens, then the help bubbles of each screen.';

  @override
  String get tipHelp => 'A question? The “?” explains every page, any time.';

  @override
  String get tipHomeSections =>
      'Your agenda here; in “Friends”, the events your friends opened to their friends.';

  @override
  String get tipHomeAddFirst =>
      'Start here: add someone you\'d like to see again.';

  @override
  String get tipHomeBirthday =>
      'A birthday today: send a message or suggest meeting up.';

  @override
  String get tipHomeToConfirm =>
      'This event is over: confirm it happened and the counter starts over.';

  @override
  String get tipHomeDue =>
      'Time to see this person: plan, tap “Seen” or snooze.';

  @override
  String get tipHomeAgenda =>
      'Your next events, by week or month; tap a day to filter.';

  @override
  String get tipHomeFab => 'Create an event, even with nobody invited yet.';

  @override
  String get tipHomeFeed =>
      'Events your friends open to their friends: join the ones you like.';

  @override
  String get tipContactsFriend =>
      'A SeeU friend has the app: you invite them to events and share chats and photos.';

  @override
  String get tipContactsCreate =>
      'A contact is a private card, just for you, so you don\'t forget to see them: they don\'t need the app.';

  @override
  String get tipContactsImport =>
      'Import people from your phone\'s address book.';

  @override
  String get tipContactsUnlinked =>
      'These SeeU friends have no card yet: create one so SeeU reminds you to see them.';

  @override
  String get tipContactsRequest =>
      'A friend request: accept to share events and photos.';

  @override
  String get tipContactsSort => 'Sort by due date to see who to meet first.';

  @override
  String get tipContactFollowUp =>
      'Last meeting and next reminder; tap the frequency to change it.';

  @override
  String get tipContactActions =>
      'Plan an event, or note that you\'ve met: the counter starts over.';

  @override
  String get tipContactSeeSoon =>
      '“See soon” puts them at the top of Home until you next meet.';

  @override
  String get tipContactFriend =>
      'They\'re also a SeeU friend: your events together and your photos are shared.';

  @override
  String get tipContactFormLastSeen =>
      'Your last meeting: the first reminder is counted from it.';

  @override
  String get tipContactFormFrequency =>
      'How often to see them? SeeU will nudge you when it\'s time.';

  @override
  String get tipImportPick =>
      'Only tick the people you want to see, not your whole address book.';

  @override
  String get tipImportFrequency =>
      'Choose a rhythm; it carries over to the next people.';

  @override
  String get tipFormVisibility =>
      'Private: only the people you invite. Friends: all your SeeU friends see it and can join.';

  @override
  String get tipFormWithWhom =>
      'Your SeeU friends get the invitation in the app; you\'ll invite the others with a link.';

  @override
  String get tipFormDateMode =>
      'A fixed date, or several timeslots: everyone votes, then you pick the best one.';

  @override
  String get tipFormSlots =>
      'Suggest up to 10 timeslots, then pick the one that suits best.';

  @override
  String get tipFormGuests =>
      'When on, your guests can invite other people, directly or by link.';

  @override
  String get tipFormNotes => 'Your notes stay private, even on a shared event.';

  @override
  String get tipEventEdit => 'Change the date, place or settings of the event.';

  @override
  String get tipEventMenu =>
      'Invite link, this event\'s notifications and reporting are here.';

  @override
  String get tipEventRsvp =>
      'Your answer: change it any time, the organizer is told.';

  @override
  String get tipEventDidItHappen =>
      'The event is over: say whether it happened.';

  @override
  String get tipEventPollGuest =>
      'Answer yes, maybe or no for each timeslot, then confirm.';

  @override
  String get tipEventPollOrganizer =>
      'Follow the answers, then pick the timeslot that works.';

  @override
  String get tipEventChat => 'Chat here with everyone taking part.';

  @override
  String get tipEventPeople => 'Add people, or create a link anyone can use.';

  @override
  String get tipEventViaLink =>
      'Came with a link: tap the row to remove this person if needed.';

  @override
  String get tipEventPhotos =>
      'Share your photos of the event with everyone here.';

  @override
  String get tipEventNotes =>
      'Your notes on this event, only you can see them.';

  @override
  String get tipHistoryViews =>
      'Your past meetups as a list, a calendar or a map.';

  @override
  String get tipHistoryFilter =>
      'Filter the events that happened or the cancelled ones.';

  @override
  String get tipDayReview =>
      'The events and photos of that day; tap one to open it.';

  @override
  String get tipProfileAddFriend =>
      'Add them as a SeeU friend to share events and photos.';

  @override
  String get tipSettingsShare =>
      'Send your profile (or your @username) to people so they can add you on SeeU.';

  @override
  String get tipSettingsPublic =>
      'Choose whether your profile has a page anyone with the link can see.';

  @override
  String get tipSettingsNotifications => 'Choose when and how SeeU nudges you.';

  @override
  String get tipSettingsReplay =>
      'See the intro screens and help bubbles again here.';

  @override
  String get tipPublicToggle =>
      'When on, anyone with your link sees this page and can add you.';

  @override
  String get legalInfo => 'Legal';

  @override
  String get privacyPolicy => 'Privacy policy';

  @override
  String get termsOfUse => 'Terms of use';

  @override
  String get legalNotice => 'Legal notice';

  @override
  String get signupLegal =>
      'By creating an account, you accept the terms of use and the privacy policy.';

  @override
  String get captchaTitle => 'Quick check';

  @override
  String get captchaText => 'Just making sure you\'re not a robot.';

  @override
  String get errCaptcha =>
      'The check didn\'t go through. Check your connection and try again.';
}
