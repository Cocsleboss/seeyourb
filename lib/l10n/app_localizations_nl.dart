// ignore: unused_import
import 'package:intl/intl.dart' as intl;

import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for Dutch Flemish (`nl`).
class AppLocalizationsNl extends AppLocalizations {
  AppLocalizationsNl([String locale = 'nl']) : super(locale);

  @override
  String get languageName => 'Nederlands';

  @override
  String get and => 'en';

  @override
  String andOthers(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: 'en $n anderen',
      one: 'en 1 andere',
    );
    return '$_temp0';
  }

  @override
  String get today => 'Vandaag';

  @override
  String get tomorrow => 'Morgen';

  @override
  String get yesterday => 'Gisteren';

  @override
  String dayAtTime(String day, String time) {
    return '$day om $time';
  }

  @override
  String get greetingNight => 'Goedenacht';

  @override
  String get greetingMorning => 'Goedemorgen';

  @override
  String get greetingAfternoon => 'Goedemiddag';

  @override
  String get greetingEvening => 'Goedenavond';

  @override
  String nDays(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n dagen',
      one: '1 dag',
    );
    return '$_temp0';
  }

  @override
  String nWeeks(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n weken',
      one: '1 week',
    );
    return '$_temp0';
  }

  @override
  String nMonths(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n maanden',
      one: '1 maand',
    );
    return '$_temp0';
  }

  @override
  String nYears(int n) {
    return '$n jaar';
  }

  @override
  String nYearsHalf(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n,5 jaar',
      one: 'anderhalf jaar',
    );
    return '$_temp0';
  }

  @override
  String shortDays(int n) {
    return '$n d';
  }

  @override
  String shortWeeks(int n) {
    return '$n w.';
  }

  @override
  String shortMonths(int n) {
    return '$n mnd';
  }

  @override
  String shortYears(int n) {
    return '$n j';
  }

  @override
  String dueOverdue(String duration) {
    return '$duration te laat';
  }

  @override
  String get dueToday => 'Vandaag weer af te spreken';

  @override
  String get dueTodayShort => 'Vand.';

  @override
  String dueIn(String duration) {
    return 'Weer afspreken over $duration';
  }

  @override
  String everyDays(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: 'om de $n dagen',
      one: 'elke dag',
    );
    return '$_temp0';
  }

  @override
  String everyWeeks(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: 'om de $n weken',
      one: 'elke week',
    );
    return '$_temp0';
  }

  @override
  String everyMonths(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: 'om de $n maanden',
      one: 'elke maand',
    );
    return '$_temp0';
  }

  @override
  String everyYears(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: 'om de $n jaar',
      one: 'elk jaar',
    );
    return '$_temp0';
  }

  @override
  String unitDays(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: 'dagen',
      one: 'dag',
    );
    return '$_temp0';
  }

  @override
  String unitWeeks(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: 'weken',
      one: 'week',
    );
    return '$_temp0';
  }

  @override
  String unitMonths(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: 'maanden',
      one: 'maand',
    );
    return '$_temp0';
  }

  @override
  String unitYears(int n) {
    return 'jaar';
  }

  @override
  String get statusPlanned => 'Gepland';

  @override
  String get statusDone => 'Doorgegaan';

  @override
  String get statusCancelled => 'Geannuleerd';

  @override
  String get rsvpPending => 'Misschien';

  @override
  String get rsvpAccepted => 'Aanvaard';

  @override
  String get rsvpDeclined => 'Geweigerd';

  @override
  String withNames(String names) {
    return 'Met $names';
  }

  @override
  String withNamesMore(String names, int n) {
    return 'Met $names en $n anderen';
  }

  @override
  String get aFriend => 'Een vriend';

  @override
  String get catFamily => 'Familie';

  @override
  String get catFriends => 'Vrienden';

  @override
  String get catWork => 'Werk';

  @override
  String get catOther => 'Andere';

  @override
  String get usernameHint =>
      '3 tot 20 tekens: kleine letters, cijfers, punt en underscore.';

  @override
  String usernameTooShort(int n) {
    return 'Minstens $n tekens.';
  }

  @override
  String get usernameBadStart => 'Moet beginnen met een letter of een cijfer.';

  @override
  String get errNetwork => 'Geen verbinding. Controleer je netwerk.';

  @override
  String get errGeneric => 'Er ging iets mis.';

  @override
  String get errSessionExpired => 'Je sessie is verlopen, log opnieuw in.';

  @override
  String get errForbidden => 'Deze actie is niet toegestaan.';

  @override
  String get errUsernameTaken => 'Deze gebruikersnaam is al in gebruik.';

  @override
  String get errUsernameInvalid => 'Ongeldige gebruikersnaam.';

  @override
  String get errFriendAlreadyLinked =>
      'Deze vriend is al gekoppeld aan een ander contact.';

  @override
  String get errDuplicate => 'Dit item bestaat al.';

  @override
  String get errFileTooLarge => 'Het bestand is te groot (max. 10 MB).';

  @override
  String get errBadCredentials => 'E-mailadres of wachtwoord onjuist.';

  @override
  String get errEmailNotConfirmed =>
      'Bevestig eerst je e-mailadres (via de link in de mail).';

  @override
  String get errEmailTaken => 'Er bestaat al een account met dit e-mailadres.';

  @override
  String get errWeakPassword =>
      'Het wachtwoord moet minstens 8 tekens bevatten.';

  @override
  String get errRateLimit =>
      'Te veel pogingen, probeer het over enkele minuten opnieuw.';

  @override
  String get errSignupsDisabled => 'Registreren is momenteel uitgeschakeld.';

  @override
  String get errInvalidEmail => 'Ongeldig e-mailadres.';

  @override
  String get errSamePassword => 'Kies een ander wachtwoord dan het vorige.';

  @override
  String get errLinkExpired => 'Ongeldige of verlopen link.';

  @override
  String get errNotFriends => 'Deze persoon is geen SeeU-vriend van je.';

  @override
  String get errNoLongerFriends => 'Jullie zijn geen vrienden meer op SeeU.';

  @override
  String get errRdvNotFound => 'Afspraak niet gevonden.';

  @override
  String get errInviteNotFound => 'Uitnodiging niet gevonden.';

  @override
  String get errRdvGone => 'Deze afspraak bestaat niet meer.';

  @override
  String get errRdvCancelled => 'Deze afspraak is geannuleerd.';

  @override
  String get errWaveAlready => 'Je hebt vandaag al een teken gegeven.';

  @override
  String get errAlreadyAnswered => 'Je hebt deze uitnodiging al beantwoord.';

  @override
  String get errBadAnswer => 'Ongeldig antwoord.';

  @override
  String get errRequestNotFound => 'Verzoek niet gevonden.';

  @override
  String get errNotOrganizer => 'Alleen de organisator kan dit doen.';

  @override
  String get errPublicNotAllowed =>
      'Je hebt nog geen toegang tot openbare evenementen.';

  @override
  String get errSlotsClosed => 'De keuze van het tijdslot is afgesloten.';

  @override
  String get errSlotsNotAllowed =>
      'Meerdere tijdsloten zijn niet mogelijk voor een openbaar evenement.';

  @override
  String get errEventNotVisible => 'Dit evenement is niet toegankelijk.';

  @override
  String get errBlocked => 'Deze actie is niet mogelijk met deze persoon.';

  @override
  String get errChatReadOnly => 'Alleen de organisator kan hier iets plaatsen.';

  @override
  String get errPhotosOrganizerOnly =>
      'Alleen de organisator kan foto\'s toevoegen.';

  @override
  String get errNotParticipant => 'Neem deel aan het evenement om mee te doen.';

  @override
  String get errTooManySlots => 'Maximaal 10 tijdsloten.';

  @override
  String errContactsAddedBeforeError(int n, Object error) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n contacten toegevoegd vóór de fout: $error',
      one: '1 contact toegevoegd vóór de fout: $error',
    );
    return '$_temp0';
  }

  @override
  String get errDeleteAccountFailed =>
      'Verwijderen lukt momenteel niet. Probeer het later opnieuw.';

  @override
  String get errLinkOtherDevice =>
      'Deze link moet geopend worden op het toestel waarop je hem hebt aangevraagd. Open de e-mail op dat toestel, of vraag hier een nieuwe link aan.';

  @override
  String get tabHome => 'Start';

  @override
  String get tabContacts => 'Contacten';

  @override
  String get tabHistory => 'Geschiedenis';

  @override
  String get tabSettings => 'Instellingen';

  @override
  String get back => 'Terug';

  @override
  String get retry => 'Opnieuw proberen';

  @override
  String get cancel => 'Annuleren';

  @override
  String get clear => 'Wissen';

  @override
  String get add => 'Toevoegen';

  @override
  String get pickDate => 'Kies een datum';

  @override
  String get notSeenYet => 'Nog niet gezien';

  @override
  String seenOn(String date) {
    return 'Gezien op $date';
  }

  @override
  String get soonPill => '★ Binnenkort';

  @override
  String get seeuFriend => 'SeeU-vriend';

  @override
  String get freqCustom => 'Aangepast';

  @override
  String get categoryOther => 'Andere…';

  @override
  String get categoryHint => 'Bv. Buren, Sport…';

  @override
  String get pushChannelName => 'SeeU-herinneringen';

  @override
  String get pushChannelDesc =>
      'Herinneringen, afspraken en activiteit van je vrienden';

  @override
  String get quickNewRdv => 'Nieuwe afspraak';

  @override
  String get quickNewContact => 'Nieuw contact';

  @override
  String get historyTitle => 'Geschiedenis';

  @override
  String get historyList => 'Lijst';

  @override
  String get historyMonth => 'Maand';

  @override
  String get historyEmptyTitle => 'Nog geen ontmoetingen';

  @override
  String get historyEmptyMessage =>
      'Afspraken die doorgingen of geannuleerd werden, verschijnen hier.';

  @override
  String get filterAll => 'Alle';

  @override
  String get filterDone => 'Doorgegaan';

  @override
  String get filterCancelled => 'Geannuleerd';

  @override
  String get historySearchHint => 'Zoeken (contact, titel, plaats)';

  @override
  String get noResults => 'Geen resultaten';

  @override
  String historyCounts(int nMet, int nCancelled) {
    String _temp0 = intl.Intl.pluralLogic(
      nMet,
      locale: localeName,
      other: '$nMet ontmoetingen',
      one: '1 ontmoeting',
    );
    return '$_temp0 · $nCancelled geannuleerd';
  }

  @override
  String get prevMonth => 'Vorige maand';

  @override
  String get nextMonth => 'Volgende maand';

  @override
  String get loading => 'Laden…';

  @override
  String get calendarNoneThisMonth => 'Geen ontmoetingen deze maand.';

  @override
  String calendarMetInMonth(int n, Object month) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n ontmoetingen in $month',
      one: '1 ontmoeting in $month',
    );
    return '$_temp0';
  }

  @override
  String calendarDayEvents(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n afspraken',
      one: '1 afspraak',
    );
    return '$_temp0';
  }

  @override
  String get dayNoEvents => 'Geen afspraken op die dag';

  @override
  String dayMetCount(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n ontmoetingen op die dag',
      one: '1 ontmoeting op die dag',
      zero: 'Geen ontmoetingen op die dag',
    );
    return '$_temp0';
  }

  @override
  String get rsvpToastAccepted => 'Afspraak aanvaard';

  @override
  String get rsvpToastDeclined => 'Uitnodiging geweigerd';

  @override
  String get rsvpToastPending => 'Gemarkeerd als ‘misschien’';

  @override
  String get rsvpDecline => 'Weigeren';

  @override
  String get rsvpAccept => 'Aanvaarden';

  @override
  String get rsvpMaybe => 'Misschien';

  @override
  String get statusFutureTitle => 'Deze afspraak is pas later gepland';

  @override
  String statusFutureMessage(String when) {
    return 'Ze is gepland op $when. Toch markeren als doorgegaan?';
  }

  @override
  String get statusFutureConfirm => 'Ja, ze is doorgegaan';

  @override
  String get statusToastDone => 'Afspraak bevestigd';

  @override
  String get statusToastDoneReset =>
      'Afspraak bevestigd: datum van de laatste ontmoeting bijgewerkt';

  @override
  String get statusToastCancelled => 'Afspraak geannuleerd';

  @override
  String get statusToastPlanned => 'Afspraak staat weer op gepland';

  @override
  String get statusSetPlanned => 'Terug op gepland zetten';

  @override
  String get statusSetDone => 'Markeren als voorbij';

  @override
  String get statusSetCancelled => 'Annuleren';

  @override
  String inviteSharesMeetup(String name) {
    return '$name deelt een ontmoeting met je';
  }

  @override
  String inviteProposes(String name) {
    return '$name stelt je een afspraak voor';
  }

  @override
  String get inviteTentativeHint =>
      'Ze staat al in je agenda als ‘misschien’. Je vriend krijgt pas bericht als je aanvaardt of weigert.';

  @override
  String get signOut => 'Uitloggen';

  @override
  String get offlineTitle => 'Je bent offline';

  @override
  String get offlineMessage =>
      'SeeU heeft een internetverbinding nodig. Controleer je netwerk en probeer opnieuw.';

  @override
  String get pageNotFound => 'Pagina niet gevonden';

  @override
  String get pageNotFoundMessage => 'Deze pagina bestaat niet (meer).';

  @override
  String get backHome => 'Terug naar start';

  @override
  String get maybeDeleted => 'Misschien is dit verwijderd.';

  @override
  String get photoAdd => 'Foto toevoegen';

  @override
  String get photoTake => 'Foto maken';

  @override
  String get photoGallery => 'Kiezen uit de galerij';

  @override
  String get photoAccessDenied =>
      'Geen toegang tot je foto\'s. Sta dit toe in de instellingen van je telefoon.';

  @override
  String get photoEmpty => 'Voeg foto\'s toe van jullie momenten samen.';

  @override
  String get photoDeleteTitle => 'Deze foto verwijderen?';

  @override
  String get irreversible => 'Dit kan niet ongedaan worden gemaakt.';

  @override
  String get delete => 'Verwijderen';

  @override
  String get photoDeleted => 'Foto verwijderd';

  @override
  String get close => 'Sluiten';

  @override
  String get pushEnabledToast => 'Meldingen ingeschakeld 🎉';

  @override
  String get pushBlockedTitle => 'Meldingen geblokkeerd';

  @override
  String get pushEnableTitle => 'Herinneringen inschakelen';

  @override
  String get pushBlockedMessage =>
      'Sta ze toe in de instellingen van je telefoon (Meldingen → SeeU), of schakel herinneringen per e-mail in bij de Instellingen van de app.';

  @override
  String get pushEnableMessage =>
      'Krijg een melding wanneer het tijd is om iemand weer te contacteren en vóór elke afspraak.';

  @override
  String get openPhoneSettings => 'Instellingen openen';

  @override
  String get seeuSettings => 'SeeU-instellingen';

  @override
  String get enable => 'Inschakelen';

  @override
  String get languageTitle => 'Taal';

  @override
  String get languageSystem => 'Taal van de telefoon';

  @override
  String get tagline => 'Vergeet nooit meer wie je graag wilt terugzien.';

  @override
  String get configMissing =>
      'Configuratie ontbreekt: start de app met --dart-define-from-file=config/env.json (SUPABASE_URL en SUPABASE_PUBLISHABLE_KEY).';

  @override
  String get errAccountExists =>
      'Er bestaat al een account met dit e-mailadres. Log in of gebruik ‘Wachtwoord vergeten’.';

  @override
  String get checkMailboxTitle => 'Bekijk je mailbox';

  @override
  String checkMailboxText(String email) {
    return 'Er is een bevestigingslink verstuurd naar $email. Open die om je account te activeren (kijk ook bij spam).';
  }

  @override
  String get magicSentTitle => 'Link verstuurd';

  @override
  String magicSentText(String email) {
    return 'Open de link die je op $email hebt gekregen om in te loggen (kijk ook bij spam).';
  }

  @override
  String get resetSentTitle => 'E-mail verstuurd';

  @override
  String resetSentText(String email) {
    return 'Als er een account bestaat voor $email, krijg je een link om een nieuw wachtwoord te kiezen.';
  }

  @override
  String get loginTab => 'Inloggen';

  @override
  String get signupTab => 'Registreren';

  @override
  String get magicLink => 'Magische link';

  @override
  String get forgotPassword => 'Wachtwoord vergeten';

  @override
  String get magicLinkHelp =>
      'Krijg een inloglink per e-mail, zonder wachtwoord.';

  @override
  String get forgotHelp =>
      'Vul je e-mailadres in: je krijgt een link om een nieuw wachtwoord te kiezen.';

  @override
  String get firstNameLabel => 'Voornaam (weergavenaam)';

  @override
  String get nameExample => 'Bv. Andrea';

  @override
  String get emailLabel => 'E-mail';

  @override
  String get emailHint => 'jij@voorbeeld.be';

  @override
  String get passwordLabel => 'Wachtwoord';

  @override
  String get passwordMin => 'Minstens 8 tekens';

  @override
  String get hidePassword => 'Wachtwoord verbergen';

  @override
  String get showPassword => 'Wachtwoord tonen';

  @override
  String get signIn => 'Inloggen';

  @override
  String get createAccount => 'Mijn account aanmaken';

  @override
  String get getLink => 'Link ontvangen';

  @override
  String get sendLink => 'Link versturen';

  @override
  String get forgotPasswordQ => 'Wachtwoord vergeten?';

  @override
  String get getMagicLink => 'Een magische link per e-mail ontvangen';

  @override
  String get completeProfileTitle => 'Vul je profiel aan';

  @override
  String get completeProfileSub =>
      'Je vrienden vinden je via je gebruikersnaam.';

  @override
  String get displayName => 'Weergavenaam';

  @override
  String get displayNameHint => 'Dit is wat je vrienden zien.';

  @override
  String get birthDate => 'Geboortedatum';

  @override
  String get birthDateHint => 'Optioneel. Alleen zichtbaar voor je vrienden.';

  @override
  String get continueLabel => 'Doorgaan';

  @override
  String signedInAs(String email) {
    return 'Ingelogd als $email';
  }

  @override
  String get passwordUpdated => 'Wachtwoord bijgewerkt';

  @override
  String get newPassword => 'Nieuw wachtwoord';

  @override
  String get backToLogin => 'Terug naar inloggen';

  @override
  String get confirmPassword => 'Bevestig het wachtwoord';

  @override
  String get passwordsDiffer => 'De twee wachtwoorden zijn verschillend.';

  @override
  String get save => 'Opslaan';

  @override
  String get usernameLabel => 'Gebruikersnaam';

  @override
  String usernameAvailable(String username) {
    return '@$username is beschikbaar';
  }

  @override
  String get usernameCheckFailed => 'Controleren lukt momenteel niet.';

  @override
  String get usernamePlaceholder => 'gebruikers.naam';

  @override
  String nowFriendsWith(String name) {
    return 'Je bent nu bevriend met $name';
  }

  @override
  String get requestDeclined => 'Verzoek geweigerd';

  @override
  String get requestCancelled => 'Verzoek geannuleerd';

  @override
  String get contactsTitle => 'Contacten';

  @override
  String get importContacts => 'Contacten importeren';

  @override
  String get friendsWithoutCard => 'SeeU-vrienden zonder fiche';

  @override
  String get tryAnotherSearch => 'Probeer een andere zoekopdracht.';

  @override
  String get groupOverdue => 'Te laat';

  @override
  String get groupThisWeek => 'Deze week';

  @override
  String get groupUpToDate => 'In orde';

  @override
  String get addSeeuFriend => 'SeeU-vriend toevoegen';

  @override
  String get addContact => 'Contact aanmaken';

  @override
  String get rdvInvitations => 'Uitnodigingen voor een afspraak';

  @override
  String get friendRequestsReceived => 'Ontvangen vriendschapsverzoeken';

  @override
  String get sentYouARequest => 'Stuurde je een verzoek';

  @override
  String get friendRequestsSent => 'Verstuurde vriendschapsverzoeken';

  @override
  String get waitingForAnswer => 'In afwachting';

  @override
  String get noContactsTitle => 'Nog geen contacten';

  @override
  String get noContactsMessage =>
      'Voeg de mensen toe die je regelmatig wilt terugzien. Wie op SeeU zit, kan je vriend worden: samen afspraken en foto\'s delen.';

  @override
  String get importFromPhone => 'Importeren uit de telefoon';

  @override
  String get contactsSearchHint =>
      'Zoeken (naam, categorie, notities, @vriend)';

  @override
  String nContacts(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n contacten',
      one: '1 contact',
    );
    return '$_temp0';
  }

  @override
  String nFriends(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n vrienden',
      one: '1 vriend',
    );
    return '$_temp0';
  }

  @override
  String nOverdue(int n) {
    return '$n te laat';
  }

  @override
  String get sortDue => 'Termijn';

  @override
  String get sortName => 'Naam';

  @override
  String get notInContactsYet => 'nog niet in je contacten';

  @override
  String markSeenTitle(String name) {
    return '$name gezien';
  }

  @override
  String snoozeTitle(String name) {
    return '$name uitstellen';
  }

  @override
  String get seeSoonTitle => 'Binnenkort te zien';

  @override
  String get seeSoonSub =>
      'Kies iemand die je wilt terugzien zonder het einde van de periode af te wachten. Die persoon blijft bovenaan tot jullie elkaar weer zien.';

  @override
  String meetingSaved(String name) {
    return 'Ontmoeting met $name opgeslagen';
  }

  @override
  String get whenDidYouSee => 'Wanneer hebben jullie elkaar gezien?';

  @override
  String get noteOptional => 'Een notitie';

  @override
  String get noteHint => 'Een herinnering, een detail om te onthouden…';

  @override
  String get markSeenHelp =>
      'De datum van de laatste ontmoeting en de volgende termijn worden automatisch bijgewerkt. De ontmoeting verschijnt in de geschiedenis.';

  @override
  String get saveMeeting => 'Ontmoeting opslaan';

  @override
  String snoozedUntil(String date) {
    return 'Herinnering uitgesteld tot $date';
  }

  @override
  String get remindMeIn => 'Herinner me er later aan, over:';

  @override
  String get orOnDate => 'Of op een bepaalde datum';

  @override
  String get snooze => 'Uitstellen';

  @override
  String addedToSeeSoon(String name) {
    return '$name toegevoegd aan de lijst ‘binnenkort te zien’';
  }

  @override
  String get searchContact => 'Contact zoeken…';

  @override
  String get allAlreadyInList => 'Al je contacten staan al in de lijst.';

  @override
  String get noMatchingContact => 'Geen overeenkomend contact.';

  @override
  String ageSuffix(int n) {
    return '($n jaar)';
  }

  @override
  String get birthdayToday => 'Vandaag jarig!';

  @override
  String get birthdayTomorrow => 'Morgen jarig';

  @override
  String birthdayInDays(int n) {
    return 'Jarig over $n dagen';
  }

  @override
  String get contactNotFound => 'Contact niet gevonden';

  @override
  String get seeMyContacts => 'Mijn contacten bekijken';

  @override
  String get edit => 'Bewerken';

  @override
  String get removedFromSeeSoon =>
      'Verwijderd uit de lijst ‘binnenkort te zien’';

  @override
  String get addedToSeeSoonHome =>
      'Toegevoegd aan de lijst ‘binnenkort te zien’ op het startscherm';

  @override
  String get deleteContactTitle => 'Dit contact verwijderen?';

  @override
  String get deleteContactMessage =>
      'De afspraken en foto\'s worden ook verwijderd. Dit kan niet ongedaan worden gemaakt.';

  @override
  String get contactDeleted => 'Contact verwijderd';

  @override
  String get friendPill => 'SeeU-vriend · afspraken en foto\'s deelbaar';

  @override
  String get lastMeeting => 'Laatste ontmoeting';

  @override
  String get notRecordedYet => 'Nog niet genoteerd';

  @override
  String get nextDue => 'Volgende termijn';

  @override
  String get snoozedSuffix => '(uitgesteld)';

  @override
  String get frequency => 'Frequentie';

  @override
  String get planRdv => 'Afspraak plannen';

  @override
  String get seenToday => 'Net gezien';

  @override
  String get inSeeSoonRemove => 'In ‘binnenkort te zien’ · verwijderen';

  @override
  String get information => 'Informatie';

  @override
  String bornOn(String date) {
    return 'Geboren op $date';
  }

  @override
  String get rdvSection => 'Afspraken';

  @override
  String get noRdvWithContact => 'Nog geen afspraken met dit contact.';

  @override
  String get upcoming => 'Gepland';

  @override
  String get past => 'Voorbij';

  @override
  String get gallery => 'Galerij';

  @override
  String get deleteContact => 'Contact verwijderen';

  @override
  String get linkToFriend => 'Koppelen aan een SeeU-vriend';

  @override
  String get linkedToAccount => 'Gekoppeld aan een SeeU-account';

  @override
  String get friendCanShare =>
      'Je kunt je afspraken doorsturen en foto\'s delen.';

  @override
  String get wantToMeet => 'Zin om af te spreken';

  @override
  String wantToMeetSent(String name) {
    return '$name weet dat je graag zou afspreken 👋';
  }

  @override
  String get manage => 'Beheren';

  @override
  String get editContact => 'Contact bewerken';

  @override
  String get nameRequired => 'De naam is verplicht.';

  @override
  String get frequencyMin => 'De frequentie moet minstens 1 zijn.';

  @override
  String get contactAdded => 'Contact toegevoegd';

  @override
  String get contactUpdated => 'Contact bijgewerkt';

  @override
  String get newContact => 'Nieuw contact';

  @override
  String get addTheContact => 'Contact aanmaken';

  @override
  String get change => 'Wijzigen';

  @override
  String get remove => 'Verwijderen';

  @override
  String get name => 'Naam';

  @override
  String get nameHintFull => 'Bv. Marie Peeters';

  @override
  String get categories => 'Categorieën';

  @override
  String get categoriesHint => 'Optioneel · meerdere keuzes mogelijk';

  @override
  String get lastMeetingOptional =>
      'Optioneel. Zonder datum start de periode vandaag.';

  @override
  String get noMeetingRecorded => 'Nog geen ontmoeting genoteerd';

  @override
  String nextDueInline(String date) {
    return 'Volgende termijn: $date';
  }

  @override
  String get phone => 'Telefoon';

  @override
  String get phoneHint => 'Bv. 0470 12 34 56';

  @override
  String get emailExample => 'Bv. marie@voorbeeld.be';

  @override
  String get birthday => 'Verjaardag';

  @override
  String get notes => 'Notities';

  @override
  String get notesHint => 'Interesses, kinderen, laatste gespreksonderwerp…';

  @override
  String get requiredFields => '* verplichte velden';

  @override
  String get importReadFailed =>
      'Je contacten op dit toestel kunnen niet gelezen worden.';

  @override
  String get importAllThere => 'Al deze contacten staan al in SeeU.';

  @override
  String importRestTitle(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: 'De overige $n in één keer',
      one: 'De laatste in één keer',
    );
    return '$_temp0';
  }

  @override
  String importRestFreq(String freq) {
    return 'Frequentie $freq';
  }

  @override
  String importRestCats(String cats) {
    return 'categorieën $cats';
  }

  @override
  String importRestLast(String date) {
    return 'laatste ontmoeting op $date';
  }

  @override
  String get addAll => 'Alles toevoegen';

  @override
  String get ignoreAllFinish => 'Alles overslaan en afronden';

  @override
  String nImported(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n contacten geïmporteerd',
      one: '1 contact geïmporteerd',
    );
    return '$_temp0';
  }

  @override
  String stepOf(int n) {
    return 'Stap $n van 3';
  }

  @override
  String get chooseContacts => 'Kies contacten';

  @override
  String continueN(int n) {
    return 'Doorgaan ($n)';
  }

  @override
  String get ignore => 'Overslaan';

  @override
  String importN(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n contacten importeren',
      one: '1 contact importeren',
    );
    return '$_temp0';
  }

  @override
  String get reviewSelection => 'Selectie nakijken';

  @override
  String get fromAddressBook => 'Uit je adresboek';

  @override
  String get fromAddressBookHelp =>
      'Kies de mensen die je in SeeU wilt opvolgen. Daarna stel je voor iedereen de frequentie in. Er wordt niets opgeslagen vóór de laatste bevestiging.';

  @override
  String get accessMyContacts => 'Toegang tot mijn contacten';

  @override
  String get contactsAccessDenied =>
      'SeeU heeft geen toegang tot je contacten. Sta dit toe in de instellingen van je telefoon en probeer opnieuw.';

  @override
  String get searchEllipsis => 'Zoeken…';

  @override
  String nChosen(int n) {
    return '$n gekozen';
  }

  @override
  String get deselectAll => 'Alles deselecteren';

  @override
  String get selectAll => 'Alles selecteren';

  @override
  String contactNofM(int n, int nTotal) {
    return 'Contact $n van $nTotal';
  }

  @override
  String duplicatesSkipped(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n bestaande contacten overgeslagen',
      one: '1 bestaand contact overgeslagen',
    );
    return '$_temp0';
  }

  @override
  String get optional => 'Optioneel';

  @override
  String restAtOnce(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: 'De overige $n in één keer…',
      one: 'De laatste in één keer…',
    );
    return '$_temp0';
  }

  @override
  String get noneKept => 'Geen contacten behouden.';

  @override
  String nKept(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n contacten behouden',
      one: '1 contact behouden',
    );
    return '$_temp0';
  }

  @override
  String nIgnored(int n) {
    return '$n overgeslagen';
  }

  @override
  String removeName(String name) {
    return '$name verwijderen';
  }

  @override
  String shareAppText(String url) {
    return 'Kom bij mij op SeeU, de app om de mensen die je graag ziet niet uit het oog te verliezen: $url';
  }

  @override
  String linkFriendTitle(String name) {
    return '$name koppelen';
  }

  @override
  String get linkFriendSub =>
      'Welk contact hoort bij deze vriend? De periode van dat contact begint opnieuw wanneer je een afspraak samen bevestigt.';

  @override
  String linkedFriendToContact(String friend, String contact) {
    return '$friend is gekoppeld aan het contact $contact';
  }

  @override
  String get createNewContact => 'Nieuw contact aanmaken';

  @override
  String get searchMyContacts => 'Zoeken in mijn contacten…';

  @override
  String get alreadyLinked => 'Al gekoppeld';

  @override
  String get suggested => 'Voorgesteld';

  @override
  String get contactUnlinked => 'Contact ontkoppeld';

  @override
  String removeFriendTitle(String name) {
    return '$name verwijderen?';
  }

  @override
  String get removeFriendMessage =>
      'Je bestaande contacten en afspraken blijven bewaard, maar jullie kunnen elkaar geen uitnodigingen meer sturen. Openstaande uitnodigingen worden geannuleerd.';

  @override
  String get friendRemoved => 'Vriend verwijderd';

  @override
  String get proposeRdv => 'Afspraak voorstellen';

  @override
  String seeContactName(String name) {
    return 'Contact $name bekijken';
  }

  @override
  String get linkToOtherContact => 'Koppelen aan een ander contact';

  @override
  String get unlinkContact => 'Loskoppelen van het contact';

  @override
  String get linkToContact => 'Koppelen aan een contact';

  @override
  String get removeFromFriends => 'Verwijderen uit mijn vrienden';

  @override
  String linkContactToFriendTitle(String name) {
    return '$name koppelen aan een SeeU-vriend';
  }

  @override
  String get linkContactToFriendSub =>
      'Je kunt dan je afspraken doorsturen en foto\'s delen. Elke vriend kan maar aan één contact gekoppeld zijn.';

  @override
  String linkedContactToFriend(String contact, String friend) {
    return '$contact is gekoppeld aan $friend';
  }

  @override
  String get noSeeuFriendsYet => 'Je hebt nog geen SeeU-vrienden.';

  @override
  String get addSeeuFriendLong => 'SeeU-vriend toevoegen';

  @override
  String linkedTo(String name) {
    return 'Gekoppeld aan $name';
  }

  @override
  String get addFriendSub =>
      'Zoek op gebruikersnaam. SeeU-vrienden delen afspraken en foto\'s.';

  @override
  String get searchFailed => 'Zoeken lukt niet';

  @override
  String requestSentTo(String name) {
    return 'Verzoek verstuurd naar $name';
  }

  @override
  String alreadyInvitedYou(String name) {
    return '$name had je al uitgenodigd: jullie zijn nu vrienden!';
  }

  @override
  String get requestAlreadySent =>
      'Verzoek al verstuurd, in afwachting van een antwoord.';

  @override
  String alreadyFriend(String name) {
    return '$name is al een vriend van je.';
  }

  @override
  String get accountGone => 'Dit account bestaat niet meer.';

  @override
  String get yourUsername => 'Je gebruikersnaam:';

  @override
  String get share => 'Delen';

  @override
  String noAccountStartsWith(String handle) {
    return 'Geen enkel account begint met $handle. Controleer de spelling, of nodig deze persoon uit om een account aan te maken.';
  }

  @override
  String get sendAppLink => 'Link naar de app sturen';

  @override
  String get requestSent => 'Verzoek verstuurd';

  @override
  String get alreadyInFriends => 'Al bevriend';

  @override
  String greetingName(String greeting, String name) {
    return '$greeting $name 👋';
  }

  @override
  String greetingAlone(String greeting) {
    return '$greeting 👋';
  }

  @override
  String get settings => 'Instellingen';

  @override
  String get newRdv => 'Nieuwe afspraak';

  @override
  String invitationsReceived(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: 'Ontvangen uitnodigingen',
      one: 'Ontvangen uitnodiging',
    );
    return '$_temp0';
  }

  @override
  String statContacts(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: 'contacten',
      one: 'contact',
    );
    return '$_temp0';
  }

  @override
  String get statOverdue => 'te laat';

  @override
  String get statUpcoming => 'gepland';

  @override
  String get didTheyHappen => 'Zijn ze doorgegaan?';

  @override
  String get toReconnect => 'Contact houden';

  @override
  String seeAllN(int n) {
    return 'Alles tonen ($n)';
  }

  @override
  String get addSeeSoon => 'Iemand toevoegen om binnenkort te zien';

  @override
  String get allUpToDate => 'Alles is in orde 🎉';

  @override
  String get allUpToDateMessage =>
      'Er is momenteel niemand om te contacteren. Toch zin om iemand te zien? Voeg die persoon toe met de knop +.';

  @override
  String get birthdaysThisWeek => 'Verjaardagen deze week';

  @override
  String inNDays(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: 'over $n dagen',
      one: 'morgen',
    );
    return '$_temp0';
  }

  @override
  String nYearsOld(int n) {
    return '$n jaar';
  }

  @override
  String get nextRdvs => 'Volgende afspraken';

  @override
  String get noRdvPlanned => 'Geen afspraken gepland';

  @override
  String get noRdvPlannedMessage =>
      'Plan een moment met iemand die je graag wilt terugzien.';

  @override
  String get plan => 'Plannen';

  @override
  String moreRdvs(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '+ $n andere geplande afspraken',
      one: '+ 1 andere geplande afspraak',
    );
    return '$_temp0';
  }

  @override
  String get welcomeTitle => 'Welkom bij SeeU';

  @override
  String get welcomeMessage =>
      'Voeg de mensen toe die je regelmatig wilt terugzien, kies een frequentie, en laat de app je herinneren wanneer het tijd is om ze te contacteren.';

  @override
  String get addFirstContact => 'Mijn eerste contact toevoegen';

  @override
  String birthdayOf(String name) {
    return '🎂 $name is jarig!';
  }

  @override
  String turnsToday(int n) {
    return 'Vandaag $n jaar ·';
  }

  @override
  String get wishThem => 'Vergeet geen felicitaties te sturen.';

  @override
  String get sendMessage => 'Bericht sturen';

  @override
  String get seen => 'Gezien';

  @override
  String removedFromList(String name) {
    return '$name verwijderd uit de lijst';
  }

  @override
  String get backToHome => 'Terug naar start';

  @override
  String get rdvGeneric => 'Afspraak';

  @override
  String get deleteRdvTitle => 'Deze afspraak verwijderen?';

  @override
  String get deleteRdvShared =>
      'Ze wordt alleen bij jou verwijderd (je vrienden houden die van hen) en je foto\'s verdwijnen uit de gedeelde galerij. Dit kan niet ongedaan worden gemaakt.';

  @override
  String get deleteRdvPrivate =>
      'De bijbehorende foto\'s worden verwijderd. Dit kan niet ongedaan worden gemaakt.';

  @override
  String get rdvDeleted => 'Afspraak verwijderd';

  @override
  String get didItHappen => 'Is deze afspraak doorgegaan?';

  @override
  String get sharedRdvInfo =>
      'Gedeelde afspraak: datum, plaats, titel en status zijn voor iedereen gelijk. Je notities blijven privé.';

  @override
  String get participants => 'Deelnemers';

  @override
  String get noParticipants => 'Geen deelnemers.';

  @override
  String get addToCalendar => 'Toevoegen aan agenda';

  @override
  String get sharedPhotos => 'Gedeelde foto\'s';

  @override
  String get photos => 'Foto\'s';

  @override
  String get photosEmptyShared =>
      'Voeg foto\'s toe van dit moment: alle deelnemers kunnen ze zien.';

  @override
  String get photosEmptyPrivate => 'Voeg foto\'s toe van dit moment.';

  @override
  String get deleteRdv => 'Afspraak verwijderen';

  @override
  String get invitedByFriend => 'Uitnodiging van een SeeU-vriend';

  @override
  String proposedBy(String name) {
    return '$name stelde je deze afspraak voor';
  }

  @override
  String get rsvpPendingHelp =>
      'Misschien: ze staat in je agenda, maar je vriend weet nog niet of je komt.';

  @override
  String get rsvpAcceptedHelp =>
      'Je hebt aanvaard. Zodra ze bevestigd is, begint je periode met dit contact opnieuw.';

  @override
  String get rsvpDeclinedHelp =>
      'Je hebt geweigerd: ze verschijnt niet meer in je lijsten.';

  @override
  String get sharing => 'Delen';

  @override
  String get sharingHelp =>
      'Als je vriend aanvaardt, hebben jullie allebei de afspraak. Zodra ze bevestigd is, begint ieders periode opnieuw en zijn de foto\'s gedeeld.';

  @override
  String get proposedThisRdv => 'Stelde je deze afspraak voor';

  @override
  String get friendNotInvited => 'SeeU-vriend · nog niet uitgenodigd';

  @override
  String get send => 'Versturen';

  @override
  String invitationSentTo(String name) {
    return 'Uitnodiging verstuurd naar $name';
  }

  @override
  String get invitationPending => 'Uitnodiging verstuurd · in afwachting';

  @override
  String get invitationCancelled => 'Uitnodiging geannuleerd';

  @override
  String get acceptedShared => 'Heeft aanvaard · gedeelde afspraak';

  @override
  String get declinedInvitation => 'Heeft de uitnodiging geweigerd';

  @override
  String get resend => 'Opnieuw versturen';

  @override
  String get editRdv => 'Afspraak bewerken';

  @override
  String get chooseOneContact => 'Kies minstens één contact.';

  @override
  String get rdvUpdated => 'Afspraak bijgewerkt';

  @override
  String get meetingRecorded => 'Ontmoeting opgeslagen';

  @override
  String get rdvPlanned => 'Afspraak gepland';

  @override
  String get inviteSendFailed =>
      'Een uitnodiging kon niet verstuurd worden: probeer opnieuw vanuit de afspraak.';

  @override
  String invitationsSentN(int n) {
    return 'Uitnodigingen verstuurd naar $n vrienden';
  }

  @override
  String get titleExample => 'Bv. Lunch, koffie, videogesprek…';

  @override
  String get saveChanges => 'Wijzigingen opslaan';

  @override
  String get planTheRdv => 'Afspraak plannen';

  @override
  String get date => 'Datum';

  @override
  String get time => 'Uur';

  @override
  String get titleOptional => 'Titel (optioneel)';

  @override
  String get placeOptional => 'Plaats';

  @override
  String get placeHint => 'Café, adres, videogesprek…';

  @override
  String get notesOptional => 'Notities';

  @override
  String get notesPrivateHint =>
      'Altijd privé, ook als de afspraak gedeeld is.';

  @override
  String get notesRdvHint => 'Gespreksonderwerpen, niet te vergeten…';

  @override
  String get status => 'Status';

  @override
  String get statusHintDone =>
      'De datum van de laatste ontmoeting van de deelnemers wordt bijgewerkt.';

  @override
  String get statusHintCancelled =>
      'Ze blijft als geannuleerd in de geschiedenis staan.';

  @override
  String get statusHintPlanned =>
      'Je krijgt vooraf een herinnering en kunt ze daarna bevestigen.';

  @override
  String get alreadyHappened => 'Deze afspraak is al voorbij';

  @override
  String get alreadyHappenedHelp =>
      'Vink aan om een voorbije ontmoeting te noteren: ze gaat rechtstreeks naar de geschiedenis en zet de teller van de deelnemers op nul.';

  @override
  String sendTo(String names) {
    return 'Versturen naar $names';
  }

  @override
  String get shareOffHelp =>
      'De afspraak blijft alleen bij jou. Je kunt ze later versturen vanuit de afspraak zelf.';

  @override
  String get shareDoneHelp =>
      'Je vriend krijgt deze ontmoeting: na aanvaarding begint de periode opnieuw en delen jullie de foto\'s.';

  @override
  String get sharePlannedHelp =>
      'Je vriend krijgt een uitnodiging: na aanvaarding hebben jullie allebei de afspraak en een gezamenlijke fotogalerij. Je notities blijven privé.';

  @override
  String get photosAfterSave =>
      'Je kunt foto\'s toevoegen zodra de afspraak is opgeslagen.';

  @override
  String get kindDueDigest => 'Contacten om te contacteren';

  @override
  String get kindBirthday => 'Verjaardag';

  @override
  String get kindRdvReminder => 'Herinnering aan een afspraak';

  @override
  String get kindRdvFollowup => 'Opvolging van een afspraak';

  @override
  String get kindFriendRequest => 'Vriendschapsverzoek';

  @override
  String get kindFriendAccept => 'Vriend aanvaard';

  @override
  String get kindRdvInvite => 'Uitnodiging voor een afspraak';

  @override
  String get kindRdvResponse => 'Antwoord op een uitnodiging';

  @override
  String get kindRdvChange => 'Gedeelde afspraak gewijzigd';

  @override
  String get kindWave => 'Zin om af te spreken';

  @override
  String get kindTest => 'Test';

  @override
  String get privacyFooter =>
      'SeeU · Je gegevens blijven privé: alleen de afspraken die je naar een vriend stuurt, worden met die vriend gedeeld.';

  @override
  String get profileUpdated => 'Profiel bijgewerkt';

  @override
  String get profile => 'Profiel';

  @override
  String get yourFirstName => 'Je voornaam';

  @override
  String get birthDateFriendsHint =>
      'Alleen zichtbaar voor je SeeU-vrienden: hun fiche over jou wordt vanzelf aangevuld.';

  @override
  String get shareMyHandle => 'Mijn @ delen';

  @override
  String get emailNeverShown =>
      'Nooit getoond aan andere gebruikers voordat jullie vrienden zijn';

  @override
  String get timezone => 'Tijdzone';

  @override
  String get timezoneHint =>
      'Automatisch gedetecteerd, gebruikt voor het uur van de herinneringen';

  @override
  String get pushDisabledDevice => 'Meldingen uitgeschakeld op dit toestel';

  @override
  String get pushEnabledDevice => 'Meldingen ingeschakeld op dit toestel';

  @override
  String get pushPermissionDenied =>
      'Geen toestemming: sta meldingen toe in de instellingen van je toestel.';

  @override
  String get testSent => 'Testmelding verstuurd';

  @override
  String get pushUnsupported =>
      'Pushmeldingen zijn niet beschikbaar in deze versie; herinneringen worden per e-mail verstuurd.';

  @override
  String get pushBlockedSettings =>
      'Meldingen geblokkeerd: sta ze toe in de instellingen van je telefoon.';

  @override
  String get pushOnDevice => 'Ingeschakeld op dit toestel';

  @override
  String get disable => 'Uitschakelen';

  @override
  String get pushOffDevice => 'Niet ingeschakeld op dit toestel';

  @override
  String get notifications => 'Meldingen';

  @override
  String get pushReminders => 'Pushherinneringen';

  @override
  String get pushRemindersSub =>
      'Op alle toestellen waarop je ze hebt ingeschakeld';

  @override
  String get emailReminders => 'Herinneringen per e-mail';

  @override
  String get emailRemindersSub =>
      'Gebruikt als geen enkel toestel pushmeldingen heeft ingeschakeld';

  @override
  String get dailyHour => 'Uur van de dagelijkse herinnering';

  @override
  String get dailyHourHint =>
      'Eén overzicht per dag van de contacten om te contacteren';

  @override
  String get notifyLead => 'Verwittigen';

  @override
  String get leadSameDay => 'Op de dag zelf';

  @override
  String leadDays(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n dagen vooraf',
      one: '1 dag vooraf',
    );
    return '$_temp0';
  }

  @override
  String leadWeeks(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n weken vooraf',
      one: '1 week vooraf',
    );
    return '$_temp0';
  }

  @override
  String get rdvReminderLead => 'Herinnering vóór een afspraak';

  @override
  String leadMinutes(int n) {
    return '$n minuten vooraf';
  }

  @override
  String leadHours(int n) {
    return '$n uur vooraf';
  }

  @override
  String get leadEve => 'De dag ervoor (24 u vooraf)';

  @override
  String get sendTestNotification => 'Testmelding versturen';

  @override
  String get lastNotifications => 'Laatste meldingen';

  @override
  String get noNotificationsYet => 'Nog geen meldingen verstuurd.';

  @override
  String get channelNone => 'geen';

  @override
  String get application => 'App';

  @override
  String get version => 'Versie';

  @override
  String get exportSubject => 'SeeU-export';

  @override
  String get data => 'Gegevens';

  @override
  String get importFromPhoneLong => 'Contacten uit de telefoon importeren';

  @override
  String get importFromPhoneSub =>
      'Uit je adresboek, met controle per contact.';

  @override
  String get exportData => 'Mijn gegevens exporteren';

  @override
  String get exportDataSub =>
      'Profiel, contacten, afspraken en lijst van foto\'s.';

  @override
  String get deleteAccountTitle => 'Je account definitief verwijderen?';

  @override
  String get deleteAccountMessage =>
      'Al je contacten, afspraken en foto\'s worden gewist. Dit kan niet ongedaan worden gemaakt.';

  @override
  String get deleteMyAccount => 'Mijn account verwijderen';

  @override
  String get accountDeleted => 'Account verwijderd';

  @override
  String get account => 'Account';

  @override
  String get changePassword => 'Wachtwoord wijzigen';

  @override
  String get passwordsNoMatch => 'De twee wachtwoorden komen niet overeen.';

  @override
  String get confirm => 'Bevestigen';

  @override
  String get visPrivate => 'Privé';

  @override
  String get visContacts => 'Vrienden';

  @override
  String get visPublic => 'Openbaar';

  @override
  String eventBy(String name) {
    return 'Evenement van $name';
  }

  @override
  String get sponsored => 'Gesponsord';

  @override
  String get dateToChoose => 'Datum te bepalen';

  @override
  String get byYou => 'Door jou';

  @override
  String nGoing(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n deelnemers',
      one: '1 deelnemer',
      zero: 'Nog niemand',
    );
    return '$_temp0';
  }

  @override
  String get youreGoing => 'Je gaat';

  @override
  String get homeAgenda => 'Mijn agenda';

  @override
  String get homeFriends => 'Vrienden';

  @override
  String get homeExplore => 'Ontdekken';

  @override
  String get exploreIntro =>
      'De komende openbare evenementen: concerten, uitstappen, ontmoetingen… Neem deel aan wat je aanspreekt.';

  @override
  String get friendsFeedIntro =>
      'De evenementen die je vrienden openstellen voor al hun vrienden. Je kunt er meteen aan deelnemen.';

  @override
  String get exploreEmptyTitle => 'Nog geen openbare evenementen';

  @override
  String get exploreEmptyMessage =>
      'Kom snel terug: evenementen die voor iedereen openstaan, verschijnen hier.';

  @override
  String get friendsFeedEmptyTitle => 'Niets gepland onder vrienden';

  @override
  String get friendsFeedEmptyMessage =>
      'Wanneer een vriend een evenement voor ‘Vrienden’ aanmaakt, verschijnt het hier. Start er zelf een!';

  @override
  String get createFriendsEvent => 'Evenement onder vrienden aanmaken';

  @override
  String get loadMore => 'Meer tonen';

  @override
  String get exploreSearchHint => 'Zoeken (titel, plaats, @organisator)';

  @override
  String get slotsAtLeastTwo =>
      'Stel minstens twee verschillende tijdsloten voor.';

  @override
  String get proposeSlots => 'Deze tijdsloten voorstellen';

  @override
  String get whoCanSee => 'Wie kan dit zien?';

  @override
  String get memberEditHint =>
      'Je neemt deel aan dit evenement: alleen de organisator kan de datum of de plaats wijzigen of het annuleren. Je notities, je contacten en de status blijven van jou.';

  @override
  String get withWhomOptional => 'Met wie?';

  @override
  String get withWhomHint =>
      'Je contacten die komen: hun teller begint opnieuw zodra het evenement voorbij is.';

  @override
  String get oneDate => 'Eén datum';

  @override
  String get severalSlots => 'Meerdere tijdsloten';

  @override
  String get descriptionLabel => 'Beschrijving';

  @override
  String get descriptionHint =>
      'Zichtbaar voor iedereen die het evenement ziet.';

  @override
  String get descriptionPlaceholder => 'Programma, wat je moet meebrengen…';

  @override
  String get statusHintCancelledAll =>
      'Het evenement wordt voor alle deelnemers geannuleerd.';

  @override
  String get shareSlotsHelp =>
      'Je vrienden krijgen de tijdsloten en geven aan wanneer ze kunnen. Daarna kies jij de datum.';

  @override
  String get contactsBroadcastHint =>
      'Al je SeeU-vrienden krijgen een melding en kunnen deelnemen.';

  @override
  String get publicPhotosHint =>
      'Openbaar evenement: alleen jij kunt aankondigingen en foto\'s plaatsen.';

  @override
  String get publicReserved =>
      'Voorlopig alleen voor geverifieerde organisatoren.';

  @override
  String get visPrivateHelp =>
      'Standaard. Alleen de mensen die je uitnodigt; nooit op je profiel of in Ontdekken.';

  @override
  String get visContactsHelp =>
      'Al je SeeU-vrienden zien het en kunnen deelnemen.';

  @override
  String get visPublicHelp =>
      'Iedereen kan het zien en zonder uitnodiging deelnemen, ook via je openbare profiel.';

  @override
  String get slotsLabel => 'Voorgestelde tijdsloten';

  @override
  String get slotsHint =>
      'Elke deelnemer geeft aan of die kan; daarna kies jij het beste tijdslot.';

  @override
  String get addSlot => 'Tijdslot toevoegen';

  @override
  String get slotsPollTitle => 'Wanneer kun je?';

  @override
  String get slotsPollHelp =>
      'Voor elk tijdslot: ✓ ik kan, ? misschien, ✗ ik kan niet.';

  @override
  String get slotYes => 'Ik kan';

  @override
  String get slotMaybe => 'Misschien';

  @override
  String get slotNo => 'Ik kan niet';

  @override
  String get slotMaybeShort => 'misschien';

  @override
  String slotCounts(int nYes, int nMaybe) {
    return '$nYes beschikbaar · $nMaybe misschien';
  }

  @override
  String get choose => 'Kiezen';

  @override
  String chooseSlotTitle(String when) {
    return 'De datum vastleggen op $when?';
  }

  @override
  String get chooseSlotMessage =>
      'De stemming wordt afgesloten en alle deelnemers krijgen bericht van de gekozen datum.';

  @override
  String get chooseThisSlot => 'Dit tijdslot kiezen';

  @override
  String get slotChosen => 'Datum gekozen, de deelnemers zijn verwittigd';

  @override
  String get slotsNoVotes => 'Nog geen antwoorden';

  @override
  String get bestSlot => 'Beste tijdslot';

  @override
  String get bestSlotsTie => 'Beste tijdsloten (gelijke stand)';

  @override
  String get slotsWaitOrganizer =>
      'Je gasten geven aan wanneer ze kunnen. Je krijgt bericht en kiest daarna de datum.';

  @override
  String get slotsWaitMember =>
      'Geef aan wanneer je kunt: de organisator kiest daarna de datum.';

  @override
  String get slotsOrganizerDecides =>
      'De organisator kiest de definitieve datum.';

  @override
  String get eventMuted => 'Meldingen van dit evenement uitgeschakeld';

  @override
  String get eventUnmuted => 'Meldingen van dit evenement weer ingeschakeld';

  @override
  String personMuted(String name) {
    return 'Evenementen en berichten van $name verborgen';
  }

  @override
  String personUnmuted(String name) {
    return '$name is niet langer verborgen';
  }

  @override
  String blockTitle(String name) {
    return '$name blokkeren?';
  }

  @override
  String get blockMessage =>
      'Jullie zijn dan geen vrienden meer, je ziet geen evenementen of berichten van deze persoon meer, en jullie kunnen elkaar niet meer vinden of uitnodigen. Je kunt de blokkering opheffen in de Instellingen.';

  @override
  String get block => 'Blokkeren';

  @override
  String blocked(String name) {
    return '$name is geblokkeerd';
  }

  @override
  String mutePerson(String name) {
    return 'Evenementen van $name verbergen';
  }

  @override
  String unmutePerson(String name) {
    return '$name niet meer verbergen';
  }

  @override
  String blockName(String name) {
    return '$name blokkeren';
  }

  @override
  String get announcements => 'Aankondigingen';

  @override
  String get chat => 'Chat';

  @override
  String get announceEmptyOrganizer =>
      'Plaats aankondigingen: alle bevestigde deelnemers krijgen bericht.';

  @override
  String get announceEmpty => 'Nog geen aankondigingen van de organisator.';

  @override
  String get chatEmpty => 'Nog geen berichten. Start het gesprek!';

  @override
  String get openAnnouncements => 'Aankondigingen bekijken';

  @override
  String get openChat => 'Chat openen';

  @override
  String nNew(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n nieuwe',
      one: '1 nieuw',
    );
    return '$_temp0';
  }

  @override
  String get deleteMessage => 'Bericht verwijderen';

  @override
  String get announceHint => 'Een aankondiging voor de deelnemers…';

  @override
  String get messageHint => 'Je bericht…';

  @override
  String get announceReadOnly =>
      'Alleen de organisator plaatst hier berichten. Als je komt, krijg je bij elke aankondiging bericht.';

  @override
  String get chatJoinToPost => 'Neem deel aan het evenement om te schrijven.';

  @override
  String get moreActions => 'Meer acties';

  @override
  String get muteEvent => 'Meldingen van dit evenement uitschakelen';

  @override
  String get unmuteEvent => 'Meldingen van dit evenement weer inschakelen';

  @override
  String get joinedToast => 'Genoteerd, je gaat!';

  @override
  String get notGoingToast => 'Genoteerd, je gaat niet';

  @override
  String organizedBy(String name) {
    return 'Georganiseerd door $name';
  }

  @override
  String get eventCancelledInfo =>
      'Dit evenement is geannuleerd door de organisator.';

  @override
  String get joinToVote => 'Neem deel om aan te geven wanneer je kunt';

  @override
  String get areYouComing => 'Kom je?';

  @override
  String get joinPublicHint =>
      'Met ‘Misschien’ komt het vrijblijvend in je agenda. Als je komt, krijg je de aankondigingen van de organisator.';

  @override
  String get joinFriendsHint =>
      'De organisator krijgt bericht als je komt. Met ‘Misschien’ komt het vrijblijvend in je agenda.';

  @override
  String get moderationTitle => 'Verborgen en geblokkeerd';

  @override
  String get moderationIntro =>
      'Verbergen schakelt de meldingen uit en haalt de evenementen uit de overzichten. Blokkeren verbreekt alle contact met de persoon.';

  @override
  String get mutedPeopleAndEvents => 'Verborgen personen en evenementen';

  @override
  String get nothingMuted => 'Niets verborgen.';

  @override
  String get eventsMuted => 'evenementen en berichten verborgen';

  @override
  String get unmute => 'Weer tonen';

  @override
  String get blockedPeople => 'Geblokkeerde personen';

  @override
  String get nobodyBlocked => 'Niemand is geblokkeerd.';

  @override
  String get unblock => 'Deblokkeren';

  @override
  String unblocked(String name) {
    return '$name is gedeblokkeerd';
  }

  @override
  String get unblockHint =>
      'Deblokkeren herstelt de vriendschap niet: je moet opnieuw een verzoek sturen.';

  @override
  String get mutedAndBlocked => 'Verborgen en geblokkeerd';

  @override
  String get mutedAndBlockedSub =>
      'Personen en evenementen die je hebt verborgen of geblokkeerd.';

  @override
  String get leaveEventTitle => 'Dit evenement uit je agenda verwijderen?';

  @override
  String get leaveEventMessage =>
      'Je neemt niet langer deel en je foto\'s verdwijnen uit de gedeelde galerij. Je kunt later opnieuw deelnemen als het nog zichtbaar is.';

  @override
  String get removeFromAgenda => 'Uit mijn agenda verwijderen';

  @override
  String get myContactsInEvent => 'Mijn contacten';

  @override
  String get photosEmptyPublicMember =>
      'De organisator deelt hier de foto\'s van het evenement.';

  @override
  String get you => 'Jij';

  @override
  String get organizer => 'Organisator';

  @override
  String andNMore(int n) {
    return 'en nog $n';
  }

  @override
  String get kindEventNew => 'Nieuw evenement onder vrienden';

  @override
  String get kindEventJoin => 'Deelnemer aan je evenement';

  @override
  String get kindEventMessage => 'Bericht in een evenement';

  @override
  String get kindEventAnnouncement => 'Aankondiging van een evenement';

  @override
  String get deleteRdvOrganizerPlanned =>
      'Jij bent de organisator: het evenement wordt voor alle deelnemers geannuleerd (ze krijgen bericht) en daarna uit je agenda verwijderd.';

  @override
  String get availabilitySaved => 'Beschikbaarheid opgeslagen';

  @override
  String get availabilitySentGoing =>
      'Beschikbaarheid verstuurd: je staat genoteerd als deelnemer';

  @override
  String get availabilitySentDeclined =>
      'Je hebt geweigerd, de organisator is verwittigd';

  @override
  String get confirmAvailabilityTitle => 'Je beschikbaarheid versturen?';

  @override
  String unansweredAsMaybe(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n tijdsloten zonder antwoord tellen als ‘misschien’.',
      one: '1 tijdslot zonder antwoord telt als ‘misschien’.',
    );
    return '$_temp0';
  }

  @override
  String get confirmAndDecline => 'Evenement weigeren';

  @override
  String get confirmAvailability => 'Mijn beschikbaarheid bevestigen';

  @override
  String get leaveWithoutSending => 'Verlaten zonder te versturen';

  @override
  String get outcomeGoing =>
      'Je kunt minstens één keer: je wordt genoteerd als deelnemer en de organisator krijgt bericht.';

  @override
  String get outcomeDeclined =>
      'Geen enkel tijdslot past: het evenement wordt geweigerd en de organisator krijgt bericht.';

  @override
  String get outcomeMaybe =>
      'Nog niets zeker: het evenement blijft op ‘misschien’ staan, zonder bericht aan de organisator.';

  @override
  String get yourAnswer => 'Je antwoord:';

  @override
  String get availabilitySent => 'Beschikbaarheid verstuurd';

  @override
  String get notSentYet => 'niet verstuurd';

  @override
  String get severalSlotsProposed => 'Meerdere tijdsloten voorgesteld';

  @override
  String get giveAvailability => 'Aangeven wanneer ik kan';

  @override
  String get slotsInviteHint =>
      'Open het evenement om per tijdslot te antwoorden.';

  @override
  String get guestsCanInvite => 'Gasten mogen andere mensen uitnodigen';

  @override
  String get guestsCanInviteHelp =>
      'Anders kun alleen jij deelnemers toevoegen of een uitnodigingslink delen.';

  @override
  String blockContactDeleted(String name) {
    return 'Je contact ‘$name’ wordt ook verwijderd: geen herinneringen meer om af te spreken.';
  }

  @override
  String blockedAndDeleted(String name) {
    return '$name is geblokkeerd en het contact verwijderd';
  }

  @override
  String get demoAds => 'Demo-advertenties';

  @override
  String get demoAdsHelp =>
      'Toont neppartners en nepadvertenties om te zien hoe ze ogen (ontwikkelmodus).';

  @override
  String get adCta => 'Meer info';

  @override
  String get earlierMessages => 'Vorige berichten';

  @override
  String get tagPersonal => '(persoonlijk)';

  @override
  String get tagShared => '(gedeeld)';

  @override
  String get titleRequired => 'Geef de afspraak een titel';

  @override
  String get descriptionHintAll => 'Zichtbaar voor alle deelnemers.';

  @override
  String get editFrequency => 'Frequentie wijzigen';

  @override
  String frequencySheetSub(String name) {
    return 'Hoe vaak wil je $name zien?';
  }

  @override
  String get frequencyUpdated => 'Frequentie bijgewerkt';

  @override
  String get organizedByYou => 'Georganiseerd door jou';

  @override
  String get youAreGuest => 'Gast';

  @override
  String get filterMine => 'Door jou georganiseerd';

  @override
  String get filterInvited => 'Uitnodigingen';

  @override
  String get noMineUpcoming => 'Geen afspraken die jij organiseert.';

  @override
  String get noInvitedUpcoming => 'Geen komende uitnodigingen.';

  @override
  String get notOnSeeu => 'Niet op SeeU';

  @override
  String notOnSeeuAddedBy(String name) {
    return 'Niet op SeeU · toegevoegd door $name';
  }

  @override
  String get memberPending => 'Misschien';

  @override
  String get inviteFriend => 'Uitnodigen';

  @override
  String get peopleLegend =>
      'Grijs icoon: geen SeeU-account. Alleen SeeU-vrienden krijgen de uitnodiging en zien de chat en de foto\'s.';

  @override
  String get leftEvent => 'Heeft de afspraak verlaten';

  @override
  String get reinvite => 'Opnieuw uitnodigen';

  @override
  String get phaseUpcoming => 'Gepland';

  @override
  String get phaseNow => 'Bezig';

  @override
  String get phasePast => 'Voorbij';

  @override
  String get keepInTouchHelp =>
      'Herinneringen volgens de frequentie die je per contact koos. Er staat niets vast: plan een afspraak, of noteer dat jullie elkaar gezien hebben.';

  @override
  String get usernameFixed =>
      'Je gebruikersnaam kan niet gewijzigd worden: zo vinden je vrienden je.';

  @override
  String get slotsPollHelpOrganizer =>
      'Jij stelde deze tijdsloten voor: je telt bij elk als beschikbaar. Dit zijn de antwoorden van de deelnemers.';

  @override
  String get slotNoAnswerYet => 'Nog geen antwoord';

  @override
  String slotYesCount(int n) {
    return '$n beschikbaar';
  }

  @override
  String slotMaybeCount(int n) {
    return '$n misschien';
  }

  @override
  String slotNoCount(int n) {
    return '$n niet beschikbaar';
  }

  @override
  String get slotsOrganizerOnlyFree =>
      'Stel alleen tijdsloten voor waarop je zelf kunt: je telt bij elk als beschikbaar.';

  @override
  String findContactOnSeeu(String name) {
    return '$name op SeeU';
  }

  @override
  String findContactOnSeeuSub(String name) {
    return 'Zoek de @gebruikersnaam: zodra het verzoek aanvaard is, wordt de fiche van $name gekoppeld en worden jullie komende afspraken gedeeld.';
  }

  @override
  String get friendRequestPending =>
      'SeeU-vriendschapsverzoek verstuurd · in afwachting';

  @override
  String friendRequestPendingHelp(String name) {
    return 'Zodra $name aanvaardt, wordt de fiche gekoppeld en worden jullie komende afspraken gedeeld.';
  }

  @override
  String get cancelRequest => 'Verzoek annuleren';

  @override
  String get findOnSeeu => 'Nog geen vrienden: zoek de @gebruikersnaam';

  @override
  String get avatarHint =>
      'Zichtbaar voor je vrienden en de deelnemers van je afspraken.';

  @override
  String get avatarUpdated => 'Profielfoto bijgewerkt';

  @override
  String get avatarRemoved => 'Profielfoto verwijderd';

  @override
  String get errBadLink =>
      'Deze link is niet geldig (bv. www.voorbeeld.be of voorbeeld.com/pagina).';

  @override
  String get linkLabel => 'Link';

  @override
  String get linkHint => 'Tickets, menu, pagina van het evenement…';

  @override
  String get placeSearchHint => 'Bar, restaurant, adres… of vrije tekst';

  @override
  String get placeFreeTextHint => 'Niet in de lijst? Behoud gewoon je tekst.';

  @override
  String get placeSearchFailed =>
      'Plaatsen zoeken lukt niet: je tekst blijft behouden zoals hij is.';

  @override
  String get openInMaps => 'Route';

  @override
  String get historyMap => 'Kaart';

  @override
  String get historyMapEmpty =>
      'Afspraken waarvan de plaats via de zoekfunctie gekozen is, verschijnen hier.';

  @override
  String get openEvent => 'Afspraak bekijken';

  @override
  String get welcomeFriendsTitle => 'Je SeeU-vrienden';

  @override
  String welcomeFriendsMessage(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other:
          'Je hebt $n SeeU-vrienden zonder contactfiche: koppel ze zodat SeeU je herinnert om af te spreken.',
      one: 'Je hebt 1 SeeU-vriend zonder contactfiche: koppel die zodat SeeU je herinnert om af te spreken.',
    );
    return '$_temp0';
  }

  @override
  String get quickHowOften => 'Hoe vaak?';

  @override
  String get quickCategory => 'Categorie';

  @override
  String get moreOptions => 'Meer opties';

  @override
  String get associate => 'Koppelen';

  @override
  String friendNowContact(String name) {
    return '$name staat nu in je contacten';
  }

  @override
  String get contactLinkHint =>
      'Optioneel. Na koppeling aan het SeeU-account kun je afspraken en foto\'s delen.';

  @override
  String get contactLinkSheetSub =>
      'Een van je SeeU-vrienden, of zoek een @gebruikersnaam: het vriendschapsverzoek vertrekt bij het opslaan.';

  @override
  String get orFindByUsername => 'Nog geen vrienden? Zoek de @gebruikersnaam';

  @override
  String get requestSentOnSave => 'verzoek verstuurd bij het opslaan';

  @override
  String get clearField => 'Wissen';

  @override
  String get placeAtMine => 'Bij mij thuis';

  @override
  String get placeVideo => 'Via videogesprek';

  @override
  String get placeTbd => 'Plaats te bepalen';

  @override
  String placeUseText(String text) {
    return '‘$text’ gebruiken';
  }

  @override
  String get placeUseTextSub => 'Zoals het is, zonder adres of kaart';

  @override
  String get requestAlreadySentLinked =>
      'verzoek al verstuurd: het wordt aan dit contact gekoppeld';

  @override
  String get requestReceivedAcceptOnSave =>
      'stuurde je een verzoek: aanvaard bij het opslaan';

  @override
  String get requestPendingShort => 'Verzoek verstuurd';

  @override
  String get requestReceivedShort => 'Stuurde een verzoek';

  @override
  String get seeuFriendShort => 'SeeU-vriend';

  @override
  String get prevWeek => 'Vorige week';

  @override
  String get nextWeek => 'Volgende week';

  @override
  String get calendarMonth => 'Maand';

  @override
  String get calendarWeek => 'Week';

  @override
  String get nothingThatDay => 'Niets gepland op die dag.';

  @override
  String nEventsHere(int n) {
    return '$n afspraken hier';
  }

  @override
  String get tabLink => 'Koppelen';

  @override
  String get tabCreate => 'Aanmaken';

  @override
  String get noContactToLink =>
      'Geen vrij contact om te koppelen: maak er een aan.';

  @override
  String get searchContactToLink => 'Zoek een van mijn contacten…';

  @override
  String get noSuggestionSearch =>
      'Geen suggestie: zoek het contact om te koppelen.';

  @override
  String get link => 'Koppelen';

  @override
  String get fullForm => 'Formulier';

  @override
  String get createContactShort => 'Aanmaken';

  @override
  String get friendsToAssociate => 'SeeU-vrienden om te koppelen';

  @override
  String get friendsToAssociateHelp =>
      'Koppel elke vriend aan een contact, of maak een fiche aan: SeeU herinnert je eraan om af te spreken, en jullie delen afspraken en foto\'s.';

  @override
  String get friendVsContactTitle => 'Contact of SeeU-vriend?';

  @override
  String get helpContactTitle => 'Contact';

  @override
  String get helpContactText =>
      'Een privéfiche, alleen voor jou: hoe vaak je de persoon wilt zien, je notities, de gegevens. De persoon heeft SeeU niet nodig.';

  @override
  String get helpFriendTitle => 'SeeU-vriend';

  @override
  String get helpFriendText =>
      'Iemand die SeeU heeft en met wie je bevriend bent (via de @gebruikersnaam): je kunt uitnodigen en afspraken, chats en foto\'s delen. Te herkennen aan het icoon 🤝.';

  @override
  String get helpLinkTitle => 'Beide, gekoppeld';

  @override
  String get helpLinkText =>
      'Koppel de fiche van een contact aan het SeeU-account: je houdt je herinneringen en notities, en jullie afspraken worden gedeeld.';

  @override
  String contactFromFriendBanner(String name) {
    return 'Fiche gekoppeld aan je SeeU-vriend $name: jullie delen afspraken en foto\'s, en de profielfoto wordt gebruikt.';
  }

  @override
  String get manageContacts => 'Mijn contacten beheren';

  @override
  String get quickBirthday => 'Verjaardag';

  @override
  String get optionalShort => 'Optioneel';

  @override
  String get toFixTitle => 'Vast te leggen';

  @override
  String get toFixHelp =>
      'Datum nog niet gekozen: antwoord op de tijdsloten, daarna legt de organisator de datum vast.';

  @override
  String answeredCount(int n, int nTotal) {
    return '$n/$nTotal hebben geantwoord';
  }

  @override
  String get bestShort => 'Beste:';

  @override
  String yourTurnToAnswer(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: 'Jij bent aan zet · $n tijdsloten',
      one: 'Jij bent aan zet · 1 tijdslot',
    );
    return '$_temp0';
  }

  @override
  String availabilitySentShort(int nYes, int nMaybe) {
    return 'Beschikbaarheid verstuurd · $nYes ja, $nMaybe misschien';
  }

  @override
  String nSlots(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n tijdsloten',
      one: '1 tijdslot',
    );
    return '$_temp0';
  }

  @override
  String get proposedSlotsThatDay => 'Voorgestelde tijdsloten op die dag';

  @override
  String get youProposed => 'Voorgesteld door jou';

  @override
  String get notAnswered => 'Niet geantwoord';

  @override
  String heldDayWarning(String title, String time) {
    return 'Je bent die dag beschikbaar voor een tijdslot van ‘$title’ ($time), waarvan de datum nog niet vastligt.';
  }

  @override
  String get legendFixed => 'datum ligt vast';

  @override
  String get legendProposed => 'voorgesteld tijdslot (datum te kiezen)';

  @override
  String get waitingForOrganizer =>
      'Wachten tot de organisator de datum vastlegt';

  @override
  String get waitingForAnswers => 'Wachten op antwoorden';

  @override
  String get yourTurnToChoose => 'Jij mag de datum kiezen';

  @override
  String get yourAnswerShort => 'Je antwoord:';

  @override
  String dateConfirmedBy(String name) {
    return 'Datum te bevestigen door $name';
  }

  @override
  String get dateYouSet => 'Jij legt de datum vast';

  @override
  String get proposedSlot => 'Voorgesteld tijdslot';

  @override
  String get keyboardDone => 'OK';

  @override
  String get messageShort => 'Bericht';

  @override
  String get addPeople => 'Mensen toevoegen';

  @override
  String get addPeopleSub => 'Uit je contacten';

  @override
  String get addPeopleHelp =>
      'Je SeeU-vrienden krijgen een uitnodiging. De anderen verschijnen bij de deelnemers met de vermelding ‘Niet op SeeU’.';

  @override
  String addNPeople(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n personen toevoegen',
      one: '1 persoon toevoegen',
    );
    return '$_temp0';
  }

  @override
  String peopleAdded(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n personen toegevoegd',
      one: '1 persoon toegevoegd',
    );
    return '$_temp0';
  }

  @override
  String get myNotes => 'Mijn notities';

  @override
  String get notesOnlyYou =>
      'Alleen zichtbaar voor jou, ook als de afspraak gedeeld is.';

  @override
  String get addNote => 'Notitie toevoegen';

  @override
  String get noReminder => 'Geen terugkerende herinnering';

  @override
  String get noReminderShort => 'Geen herinnering';

  @override
  String get freqNever => 'Geen herinnering';

  @override
  String get noReminderHelp =>
      'Geen herinnering: dit contact verschijnt nooit in ‘Contact houden’.';

  @override
  String get addAsFriend => 'Toevoegen als SeeU-vriend';

  @override
  String get friendRequestSentShort => 'Verzoek verstuurd';

  @override
  String get inviteWithLink => 'Uitnodigen met een link';

  @override
  String get inviteLinkShort => 'Uitnodigingslink';

  @override
  String get inviteWithLinkHelp =>
      'Maak een link om via WhatsApp, Messenger, sms… te sturen naar mensen die (nog) geen SeeU-vrienden van je zijn.';

  @override
  String get linkAnyoneTitle =>
      'Iedereen met deze link kan deelnemen aan het evenement';

  @override
  String get linkAnyoneBody =>
      'Ook zonder SeeU-vriend van je te zijn. Stuur hem alleen naar wie je wilt uitnodigen: als hij rondgaat, schakel hem dan uit of maak een nieuwe.';

  @override
  String get createLink => 'Uitnodigingslink maken';

  @override
  String get newLink => 'Nieuwe link';

  @override
  String get newLinkHelp =>
      'Een nieuwe link vervangt de oude, die dan niet meer werkt. Wie al ingeschreven is, blijft.';

  @override
  String get linkRenewed => 'Nieuwe link gemaakt: de oude werkt niet meer';

  @override
  String get disableLink => 'Uitschakelen';

  @override
  String get disableLinkTitle => 'De link uitschakelen?';

  @override
  String get disableLinkMessage =>
      'Met je link kan niemand nog deelnemen aan het evenement. Wie al ingeschreven is, blijft.';

  @override
  String get disableLinkMessageOrganizer =>
      'Met geen enkele link van het evenement (ook die van gasten) kan nog iemand deelnemen. Wie al ingeschreven is, blijft.';

  @override
  String get linkDisabled => 'Link uitgeschakeld';

  @override
  String shareInviteText(String title, String link) {
    return 'Ik nodig je uit voor ‘$title’ op SeeU: $link';
  }

  @override
  String get linkInvalidTitle => 'Ongeldige uitnodigingslink';

  @override
  String invitedByLinkOf(String name) {
    return '$name nodigt je uit met een link';
  }

  @override
  String get imGoing => 'Ik kom';

  @override
  String joinByLinkHint(String name) {
    return '$name krijgt bericht. Je vindt het evenement terug in je agenda.';
  }

  @override
  String get yourOwnEvent => 'Dit is je eigen evenement.';

  @override
  String get removedFromEventInfo =>
      'De organisator heeft je uit dit evenement verwijderd: met deze link kun je niet meer deelnemen.';

  @override
  String get errLinkInvalid => 'Deze uitnodigingslink werkt niet meer.';

  @override
  String get errRemovedFromEvent =>
      'De organisator heeft je uit dit evenement verwijderd.';

  @override
  String get joinedViaLink => 'Via de link gekomen';

  @override
  String joinedViaLinkOf(String name) {
    return 'Via de link van $name gekomen';
  }

  @override
  String get seeProfile => 'Profiel bekijken';

  @override
  String get removeFromEvent => 'Uit het evenement verwijderen';

  @override
  String removeFromEventTitle(String name) {
    return '$name verwijderen?';
  }

  @override
  String get removeFromEventMessage =>
      'Deze persoon maakt geen deel meer uit van het evenement en kan niet terugkomen via een link. Je kunt wel zelf opnieuw uitnodigen.';

  @override
  String removedFromEventToast(String name) {
    return '$name maakt geen deel meer uit van het evenement';
  }

  @override
  String get withWhomPrivateHint =>
      'Nog niemand? Na het aanmaken kun je een uitnodigingslink delen.';

  @override
  String get guestsCanInviteOnHelp =>
      'Door hun SeeU-vrienden uit te nodigen, of met een uitnodigingslink.';

  @override
  String publicProfileOffInfo2(String username) {
    return 'Uitgeschakeld: geen webpagina en geen link. Mensen kunnen je toevoegen in de SeeU-app door @$username te zoeken.';
  }

  @override
  String get friendCityHelp =>
      'De stad van het SeeU-account, als die met vrienden gedeeld wordt.';

  @override
  String get friendNoCity => 'Geen stad opgegeven';

  @override
  String get friendNoCard => 'SeeU-vriend, zonder fiche';

  @override
  String get groupFriendsNoCard => 'SeeU-vrienden zonder fiche';

  @override
  String get copied => 'Gekopieerd';

  @override
  String get withWhomEmptyPrivate =>
      'Nog niemand om toe te voegen: zodra het evenement is aangemaakt, kun je uitnodigen met een link.';

  @override
  String get withWhomEmptyFriends =>
      'Je SeeU-vrienden zien het en kunnen deelnemen. Je kunt ook uitnodigen met een link.';

  @override
  String get adSee => 'Bekijken';

  @override
  String get adCatCafe => 'Café';

  @override
  String get adCatBar => 'Bar';

  @override
  String get adCatParty => 'Feest';

  @override
  String get adCatRestaurant => 'Restaurant';

  @override
  String get adCatActivity => 'Activiteit';

  @override
  String get adCatCulture => 'Cultuur';

  @override
  String get adCatOther => 'Andere';

  @override
  String get partnersTitle => 'Partnerlocaties';

  @override
  String get partnersCityHint => 'Stad zoeken';

  @override
  String get partnersAroundMe => 'In mijn buurt';

  @override
  String partnersNoneIn(String city) {
    return 'Nog geen partners in $city';
  }

  @override
  String get partnersNoneHere => 'Nog geen partners in de buurt';

  @override
  String get partnersTryCity => 'Zoek een andere stad bovenaan het scherm.';

  @override
  String get partnersNoLocation => 'Locatie niet beschikbaar: zoek een stad.';

  @override
  String get partnerCreateRdv => 'Hier een afspraak maken';

  @override
  String get partnerPickPlace => 'Deze plaats kiezen';

  @override
  String get partnerDirections => 'Route';

  @override
  String get partnerWebsite => 'Website';

  @override
  String get partnerCall => 'Bellen';

  @override
  String get adPrivacyChoices => 'Advertentiekeuzes';

  @override
  String get adPrivacyChoicesSub =>
      'Je toestemming voor gepersonaliseerde advertenties wijzigen';

  @override
  String get houseAdTitle => 'Jouw zaak hier?';

  @override
  String get houseAdBody =>
      'Café, bar, feest… Laat SeeU-gebruikers in de buurt je zaak ontdekken.';

  @override
  String get houseAdShort => 'Word SeeU-partner';

  @override
  String autoTitleWith(String names) {
    return 'Afspraak met $names';
  }

  @override
  String autoTitleWithMore(String names, int n) {
    return 'Afspraak met $names en $n anderen';
  }

  @override
  String autoTitleAt(String place) {
    return 'Afspraak bij $place';
  }

  @override
  String get autoTitleAtMine => 'Afspraak bij mij thuis';

  @override
  String get autoTitleDefault => 'Afspraak';

  @override
  String get formCheckBelow =>
      'Datum, titel, plaats: controleer de details en bevestig.';

  @override
  String get publicProfileTitle => 'Openbaar profiel en delen';

  @override
  String get publicProfileRowSub =>
      'Je link, wat anderen zien, je openbare evenementen';

  @override
  String get myProfileLink => 'Je profiellink';

  @override
  String get myProfileLinkHelp =>
      'Deel hem op Instagram, WhatsApp, Messenger… Hij opent je profiel in SeeU, of stelt voor om de app te installeren.';

  @override
  String get copyLink => 'Link kopiëren';

  @override
  String get copy => 'Kopiëren';

  @override
  String copyMyUsername(String username) {
    return '@$username kopiëren';
  }

  @override
  String get linkCopied => 'Link gekopieerd';

  @override
  String get showQrCode => 'QR-code';

  @override
  String get qrCodeTitle => 'Je SeeU-QR-code';

  @override
  String get qrCodeHelp =>
      'Laat hem scannen: je profiel opent, klaar om je als vriend toe te voegen.';

  @override
  String shareProfileText(String username, String link) {
    return 'Vind me op SeeU: @$username\n$link';
  }

  @override
  String get shareMyProfile => 'Mijn profiel delen';

  @override
  String get publicProfileToggle => 'Openbaar profiel';

  @override
  String get publicProfileToggleSub =>
      'Een webpagina, zichtbaar voor iedereen met de link, met alleen de informatie die je hieronder kiest.';

  @override
  String get publicProfileOffInfo =>
      'Uitgeschakeld: je link opent nog steeds SeeU, maar er is geen openbare pagina.';

  @override
  String get publicFieldsTitle => 'Zichtbare informatie';

  @override
  String get publicFieldAvatar => 'Profielfoto';

  @override
  String get publicFieldName => 'Weergavenaam';

  @override
  String get publicFieldCity => 'Woonplaats';

  @override
  String get publicFieldBio => 'Bio';

  @override
  String get publicFieldsHelp =>
      'Je @gebruikersnaam is altijd zichtbaar: het is het adres van de pagina. Je e-mailadres en je contacten zijn dat nooit.';

  @override
  String get publicEventsTitle => 'Getoonde evenementen';

  @override
  String get publicEventsNone => 'Geen';

  @override
  String get publicEventsSelected => 'Gekozen';

  @override
  String get publicEventsAll => 'Alle';

  @override
  String get publicEventsHelp =>
      'Alleen openbare evenementen (die je organiseert of waaraan je deelneemt). Privé-evenementen of evenementen onder vrienden verschijnen nooit.';

  @override
  String get publicEventsPick => 'Te tonen evenementen';

  @override
  String get noPublicEventsYet =>
      'Geen komende openbare evenementen die je organiseert of waaraan je deelneemt.';

  @override
  String get inAppVisibilityTitle => 'In de app';

  @override
  String get inAppVisibilityHelp =>
      'SeeU-leden zien altijd je naam, je @gebruikersnaam en je foto (zoals in de zoekfunctie). Je vrienden zien ook je bio en je evenementen voor ‘Vrienden’.';

  @override
  String get friendsSeeCity => 'Mijn vrienden zien mijn stad';

  @override
  String get friendsSeeCitySub =>
      'Om jullie aan elkaar voor te stellen wanneer je in elkaars stad bent.';

  @override
  String get previewMyProfile => 'Mijn profiel bekijken';

  @override
  String get cityLabel => 'Woonplaats';

  @override
  String get cityHint => 'Stad zoeken';

  @override
  String get cityHelp =>
      'Dient om voor te stellen wie je kunt zien als je op reis bent.';

  @override
  String get bioLabel => 'Bio';

  @override
  String get bioHint => 'Enkele woorden over jou';

  @override
  String get contactCityLabel => 'Stad';

  @override
  String get contactCityHelp =>
      'Waar deze persoon woont: SeeU herinnert je eraan als je in de buurt komt.';

  @override
  String livesIn(String city) {
    return 'Woont in $city';
  }

  @override
  String get userProfileTitle => 'Profiel';

  @override
  String get profileNotFound => 'Profiel niet gevonden';

  @override
  String get profileNotFoundMessage =>
      'Dit profiel bestaat niet of is niet meer beschikbaar.';

  @override
  String get requestSentButton => 'Verzoek verstuurd';

  @override
  String get acceptRequest => 'Verzoek aanvaarden';

  @override
  String get alreadyFriends => 'Jullie zijn vrienden op SeeU';

  @override
  String get addToMyContacts => 'Toevoegen aan mijn contacten';

  @override
  String get seeContactCard => 'Contactfiche bekijken';

  @override
  String mutualFriends(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n gemeenschappelijke vrienden',
      one: '1 gemeenschappelijke vriend',
    );
    return '$_temp0';
  }

  @override
  String get theirEvents => 'Komende evenementen';

  @override
  String get noVisibleEvents => 'Nog geen zichtbare evenementen.';

  @override
  String get thisIsYou => 'Dit is je profiel zoals je vrienden het zien.';

  @override
  String get editMyProfile => 'Bewerken';

  @override
  String get seeSeeuProfile => 'SeeU-profiel bekijken';

  @override
  String get roleOrganizer => 'Organiseert';

  @override
  String get roleGoing => 'Neemt deel';

  @override
  String get report => 'Melden';

  @override
  String reportPerson(String name) {
    return '$name melden';
  }

  @override
  String get reportEvent => 'Evenement melden';

  @override
  String get reportMessage => 'Dit bericht melden';

  @override
  String get reportPhoto => 'Deze foto melden';

  @override
  String get reportSub =>
      'Je melding blijft anoniem: de persoon zal niet weten dat jij het was.';

  @override
  String get reportReason => 'Reden';

  @override
  String get reasonSpam => 'Spam of reclame';

  @override
  String get reasonHarassment => 'Pesterijen of intimidatie';

  @override
  String get reasonInappropriate => 'Ongepaste inhoud';

  @override
  String get reasonFakeProfile => 'Vals profiel';

  @override
  String get reasonOther => 'Andere';

  @override
  String get reportComment => 'Opmerking (optioneel)';

  @override
  String get reportCommentHint => 'Wat er gebeurd is, in enkele woorden';

  @override
  String get reportAlsoBlock => 'Deze persoon ook blokkeren';

  @override
  String get sendReport => 'Melding versturen';

  @override
  String get reportSent => 'Bedankt, ons team bekijkt deze melding.';

  @override
  String get bannedTitle => 'Account geschorst';

  @override
  String get bannedMessage =>
      'Dit SeeU-account is geschorst omdat de gebruiksregels niet zijn nageleefd. Het kan niet meer gebruikt worden.';

  @override
  String get bannedHelp =>
      'Denk je dat dit een vergissing is? Neem dan contact op met SeeU-support.';

  @override
  String get errAccountBanned => 'Dit account is geschorst.';

  @override
  String get errForbiddenField => 'Dit veld kan niet gewijzigd worden.';

  @override
  String get errTooManyReports =>
      'Te veel meldingen vandaag. Probeer het morgen opnieuw.';

  @override
  String get errReportTarget =>
      'Deze inhoud bestaat niet meer of is niet meer zichtbaar.';

  @override
  String get errReportSelf => 'Je kunt jezelf niet melden.';

  @override
  String pendingProfileBanner(String username) {
    return 'Maak een account aan (of log in) om @$username op SeeU te vinden.';
  }

  @override
  String get pendingEventBanner =>
      'Maak een account aan (of log in) om dit evenement te zien.';

  @override
  String get travelCardTitle => 'Je zou hen daar kunnen zien';

  @override
  String get travelCardSub =>
      'Ze wonen dicht bij deze plaats, ver van jou thuis.';

  @override
  String travelRow(String city, String km) {
    return '$city · $km km';
  }

  @override
  String travelFormHint(String name, String city) {
    return '$name woont in $city: jullie zouden elkaar kunnen zien tijdens je verblijf.';
  }

  @override
  String travelFormHintMany(String name, int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n andere personen',
      one: '1 andere persoon',
    );
    return '$name en $_temp0 wonen in de buurt: een kans om elkaar te zien tijdens je verblijf.';
  }

  @override
  String get travelSetCity =>
      'Voeg je woonplaats toe (Instellingen → Profiel) om te weten wie je op reis zou kunnen zien.';

  @override
  String get notifyTravel => 'Suggesties op reis';

  @override
  String get notifyTravelSub =>
      'Enkele dagen vóór een evenement ver van huis: wie er in de buurt woont.';

  @override
  String get kindTravelNearby => 'Suggestie op reis';

  @override
  String get showOnProfile => 'Tonen op mijn openbare profiel';

  @override
  String get showOnProfileSub =>
      'Zichtbaar op je openbare pagina (getoonde evenementen: ‘Gekozen’).';

  @override
  String get showOnProfileSubOff =>
      'Je openbare profiel toont momenteel geen evenementen: Instellingen → Openbaar profiel en delen.';

  @override
  String get showOnProfileSubAll =>
      'Al je openbare evenementen staan al op je openbare profiel.';

  @override
  String get shareEvent => 'Evenement delen';

  @override
  String shareEventText(String title, String link) {
    return '$title op SeeU\n$link';
  }

  @override
  String get shareEventFriendsHint =>
      'De link opent voor je SeeU-vrienden (evenement voor ‘Vrienden’).';

  @override
  String get tutoSkip => 'Overslaan';

  @override
  String get tutoSkipAll => 'Uitleg uitschakelen';

  @override
  String get tutoNext => 'Volgende';

  @override
  String get tutoGotIt => 'Begrepen';

  @override
  String get tutoLater => 'Later';

  @override
  String get helpThisPage => 'Hulp bij deze pagina';

  @override
  String get helpNothingHere => 'Hier valt niets speciaals uit te leggen.';

  @override
  String get welcome1Title => 'Houd contact met wie echt telt';

  @override
  String get welcome1Body =>
      'Kies voor elke dierbare hoe vaak je wilt afspreken: elke week, elke maand, twee keer per jaar… Je lijst blijft privé.';

  @override
  String get welcome2Title => 'SeeU geeft je een seintje';

  @override
  String get welcome2Body =>
      'Als het zover is, verschijnt de persoon op je startscherm. Plan een afspraak of noteer ‘Gezien’: de teller begint opnieuw. Komt het niet uit? Stel uit, zonder schuldgevoel.';

  @override
  String get welcome3Title => 'Zie elkaar in het echt';

  @override
  String get welcome3Body =>
      'Nodig je SeeU-vrienden uit, of eender wie met een link. Stel meerdere tijdsloten voor, iedereen stemt, en daarna chatten jullie en delen jullie foto\'s.';

  @override
  String get welcome3Start =>
      'Voeg om te beginnen de mensen toe die je wilt terugzien:';

  @override
  String get welcomeEventSample => 'Etentje bij Marie';

  @override
  String get welcomeDueToday => 'Terug te zien';

  @override
  String get welcomeImport => 'Mijn contacten importeren';

  @override
  String get welcomeAddByHand => 'Iemand zelf toevoegen';

  @override
  String get tutoInvitedTitle => 'Welkom bij SeeU 👋';

  @override
  String get tutoInvitedBody =>
      'Je afspraak staat in je agenda. SeeU helpt je ook om je dierbaren op het juiste ritme terug te zien: je krijgt een seintje als het zover is.';

  @override
  String get tutoJoinWelcome =>
      'Welkom bij SeeU 👋 Beantwoord de uitnodiging hieronder: meer heb je niet nodig om te beginnen.';

  @override
  String get tutoReplay => 'Uitleg opnieuw bekijken';

  @override
  String get tutoReplaySub =>
      'De introductieschermen, daarna de hulpballonnen op de schermen.';

  @override
  String get tipHelp =>
      'Een vraag? De ‘?’ legt elke pagina uit, wanneer je maar wilt.';

  @override
  String get tipHomeSections =>
      'Hier je agenda; bij ‘Vrienden’ de afspraken die je vrienden openstellen.';

  @override
  String get tipHomeAddFirst =>
      'Begin hier: voeg iemand toe die je graag wilt terugzien.';

  @override
  String get tipHomeBirthday =>
      'Iemand is vandaag jarig: stuur een berichtje of stel voor om af te spreken.';

  @override
  String get tipHomeToConfirm =>
      'Deze afspraak is voorbij: bevestig dat ze doorging en de teller begint opnieuw.';

  @override
  String get tipHomeDue =>
      'Tijd om deze persoon terug te zien: plan, noteer ‘Gezien’ of stel uit.';

  @override
  String get tipHomeAgenda =>
      'Je volgende afspraken, per week of per maand; tik op een dag om te filteren.';

  @override
  String get tipHomeFab =>
      'Maak een afspraak, ook als er nog niemand is uitgenodigd.';

  @override
  String get tipHomeFeed =>
      'De afspraken die je vrienden openstellen voor hun vrienden: neem deel aan wat je aanspreekt.';

  @override
  String get tipContactsFriend =>
      'Een SeeU-vriend heeft de app: je nodigt uit voor je afspraken en deelt chats en foto\'s.';

  @override
  String get tipContactsCreate =>
      'Een contact is een privéfiche, alleen voor jou, om niet te vergeten af te spreken: de app is niet nodig.';

  @override
  String get tipContactsImport =>
      'Importeer mensen uit het adresboek van je telefoon.';

  @override
  String get tipContactsUnlinked =>
      'Deze SeeU-vrienden hebben nog geen fiche: maak er een aan zodat SeeU je herinnert om af te spreken.';

  @override
  String get tipContactsRequest =>
      'Een vriendschapsverzoek: aanvaard het om afspraken en foto\'s te delen.';

  @override
  String get tipContactsSort =>
      'Sorteer op termijn om te zien wie eerst aan de beurt is.';

  @override
  String get tipContactFollowUp =>
      'Laatste ontmoeting en volgende herinnering; tik op de frequentie om ze te wijzigen.';

  @override
  String get tipContactActions =>
      'Plan een afspraak, of noteer dat jullie elkaar gezien hebben: de teller begint opnieuw.';

  @override
  String get tipContactSeeSoon =>
      '‘Binnenkort te zien’ zet deze persoon bovenaan je startscherm tot jullie volgende ontmoeting.';

  @override
  String get tipContactFriend =>
      'Dit is ook een SeeU-vriend: jullie gezamenlijke afspraken en foto\'s worden gedeeld.';

  @override
  String get tipContactFormLastSeen =>
      'Jullie laatste ontmoeting: de eerste herinnering wordt van daaruit berekend.';

  @override
  String get tipContactFormFrequency =>
      'Hoe vaak wil je afspreken? SeeU geeft je een seintje als het zover is.';

  @override
  String get tipImportPick =>
      'Vink alleen aan wie je wilt terugzien, niet je hele adresboek.';

  @override
  String get tipImportFrequency =>
      'Kies een ritme; het wordt overgenomen voor de volgende personen.';

  @override
  String get tipFormVisibility =>
      'Privé: alleen de genodigden. Vrienden: al je SeeU-vrienden zien het en kunnen deelnemen.';

  @override
  String get tipFormWithWhom =>
      'Je SeeU-vrienden krijgen de uitnodiging in de app; de anderen nodig je uit met een link.';

  @override
  String get tipFormDateMode =>
      'Eén vaste datum of meerdere tijdsloten: iedereen stemt, daarna kies jij het beste.';

  @override
  String get tipFormSlots =>
      'Stel tot 10 tijdsloten voor en kies dan wat het best past.';

  @override
  String get tipFormGuests =>
      'Ingeschakeld kunnen je gasten andere mensen uitnodigen, rechtstreeks of via een link.';

  @override
  String get tipFormNotes =>
      'Je notities blijven privé, ook bij een gedeelde afspraak.';

  @override
  String get tipEventEdit =>
      'Wijzig de datum, de plaats of de instellingen van de afspraak.';

  @override
  String get tipEventMenu =>
      'Uitnodigingslink, meldingen van deze afspraak en melden vind je hier.';

  @override
  String get tipEventRsvp =>
      'Je antwoord: wijzig het wanneer je wilt, de organisator krijgt bericht.';

  @override
  String get tipEventDidItHappen =>
      'De afspraak is voorbij: geef aan of ze doorging.';

  @override
  String get tipEventPollGuest =>
      'Antwoord ja, misschien of nee voor elk tijdslot en bevestig.';

  @override
  String get tipEventPollOrganizer =>
      'Volg de antwoorden en kies dan het tijdslot dat past.';

  @override
  String get tipEventChat => 'Chat hier met alle deelnemers.';

  @override
  String get tipEventPeople =>
      'Voeg mensen toe, of maak een link die iedereen kan gebruiken.';

  @override
  String get tipEventViaLink =>
      'Via een link gekomen: tik op de regel om deze persoon indien nodig te verwijderen.';

  @override
  String get tipEventPhotos =>
      'Deel hier je foto\'s van de afspraak met iedereen.';

  @override
  String get tipEventNotes =>
      'Je notities over deze afspraak, alleen zichtbaar voor jou.';

  @override
  String get tipHistoryViews =>
      'Je voorbije ontmoetingen als lijst, kalender of op een kaart.';

  @override
  String get tipHistoryFilter =>
      'Filter op afspraken die doorgingen of geannuleerd werden.';

  @override
  String get tipDayReview =>
      'De afspraken en foto\'s van die dag; tik erop om ze te openen.';

  @override
  String get tipProfileAddFriend =>
      'Voeg toe als SeeU-vriend om afspraken en foto\'s te delen.';

  @override
  String get tipSettingsShare =>
      'Stuur je profiel (of je @gebruikersnaam) naar je dierbaren zodat ze je op SeeU toevoegen.';

  @override
  String get tipSettingsPublic =>
      'Kies of je profiel een pagina heeft die via een link zichtbaar is.';

  @override
  String get tipSettingsNotifications =>
      'Kies wanneer en hoe SeeU je een seintje geeft.';

  @override
  String get tipSettingsReplay =>
      'Bekijk hier opnieuw de introductieschermen en de hulpballonnen.';

  @override
  String get tipPublicToggle =>
      'Ingeschakeld: iedereen met je link ziet deze pagina en kan je toevoegen.';

  @override
  String get legalInfo => 'Juridische informatie';

  @override
  String get privacyPolicy => 'Privacybeleid';

  @override
  String get termsOfUse => 'Gebruiksvoorwaarden';

  @override
  String get legalNotice => 'Wettelijke vermeldingen';

  @override
  String get signupLegal =>
      'Door een account aan te maken, aanvaard je de gebruiksvoorwaarden en het privacybeleid.';

  @override
  String get captchaTitle => 'Snelle controle';

  @override
  String get captchaText => 'Even controleren of je geen robot bent.';

  @override
  String get errCaptcha =>
      'De controle is mislukt. Controleer je verbinding en probeer opnieuw.';
}
