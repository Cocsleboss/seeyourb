// ignore: unused_import
import 'package:intl/intl.dart' as intl;

import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for Bulgarian (`bg`).
class AppLocalizationsBg extends AppLocalizations {
  AppLocalizationsBg([String locale = 'bg']) : super(locale);

  @override
  String get languageName => 'Български';

  @override
  String get and => 'и';

  @override
  String andOthers(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: 'и още $n',
      one: 'и още 1',
    );
    return '$_temp0';
  }

  @override
  String get today => 'Днес';

  @override
  String get tomorrow => 'Утре';

  @override
  String get yesterday => 'Вчера';

  @override
  String dayAtTime(String day, String time) {
    return '$day в $time';
  }

  @override
  String get greetingNight => 'Лека нощ';

  @override
  String get greetingMorning => 'Добро утро';

  @override
  String get greetingAfternoon => 'Добър ден';

  @override
  String get greetingEvening => 'Добър вечер';

  @override
  String nDays(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n дни',
      one: '1 ден',
    );
    return '$_temp0';
  }

  @override
  String nWeeks(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n седмици',
      one: '1 седмица',
    );
    return '$_temp0';
  }

  @override
  String nMonths(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n месеца',
      one: '1 месец',
    );
    return '$_temp0';
  }

  @override
  String nYears(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n години',
      one: '1 година',
    );
    return '$_temp0';
  }

  @override
  String nYearsHalf(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n години и половина',
      one: 'година и половина',
    );
    return '$_temp0';
  }

  @override
  String shortDays(int n) {
    return '$n дн.';
  }

  @override
  String shortWeeks(int n) {
    return '$n седм.';
  }

  @override
  String shortMonths(int n) {
    return '$n мес.';
  }

  @override
  String shortYears(int n) {
    return '$n г.';
  }

  @override
  String dueOverdue(String duration) {
    return 'Закъснение: $duration';
  }

  @override
  String get dueToday => 'Днес е време да се видите';

  @override
  String get dueTodayShort => 'Днес';

  @override
  String dueIn(String duration) {
    return 'Време за среща след $duration';
  }

  @override
  String everyDays(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: 'на всеки $n дни',
      one: 'всеки ден',
    );
    return '$_temp0';
  }

  @override
  String everyWeeks(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: 'на всеки $n седмици',
      one: 'всяка седмица',
    );
    return '$_temp0';
  }

  @override
  String everyMonths(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: 'на всеки $n месеца',
      one: 'всеки месец',
    );
    return '$_temp0';
  }

  @override
  String everyYears(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: 'на всеки $n години',
      one: 'всяка година',
    );
    return '$_temp0';
  }

  @override
  String unitDays(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: 'дни',
      one: 'ден',
    );
    return '$_temp0';
  }

  @override
  String unitWeeks(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: 'седмици',
      one: 'седмица',
    );
    return '$_temp0';
  }

  @override
  String unitMonths(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: 'месеца',
      one: 'месец',
    );
    return '$_temp0';
  }

  @override
  String unitYears(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: 'години',
      one: 'година',
    );
    return '$_temp0';
  }

  @override
  String get statusPlanned => 'Планирана';

  @override
  String get statusDone => 'Състояла се';

  @override
  String get statusCancelled => 'Отменена';

  @override
  String get rsvpPending => 'Може би';

  @override
  String get rsvpAccepted => 'Приета';

  @override
  String get rsvpDeclined => 'Отказана';

  @override
  String withNames(String names) {
    return 'С $names';
  }

  @override
  String withNamesMore(String names, int n) {
    return 'С $names и още $n';
  }

  @override
  String get aFriend => 'Приятел';

  @override
  String get catFamily => 'Семейство';

  @override
  String get catFriends => 'Приятели';

  @override
  String get catWork => 'Работа';

  @override
  String get catOther => 'Други';

  @override
  String get usernameHint =>
      'От 3 до 20 знака: малки латински букви, цифри, точка и долна черта.';

  @override
  String usernameTooShort(int n) {
    return 'Поне $n знака.';
  }

  @override
  String get usernameBadStart => 'Трябва да започва с буква или цифра.';

  @override
  String get errNetwork => 'Няма връзка. Проверете мрежата си.';

  @override
  String get errGeneric => 'Възникна грешка.';

  @override
  String get errSessionExpired => 'Сесията изтече, влезте отново.';

  @override
  String get errForbidden => 'Действието не е разрешено.';

  @override
  String get errUsernameTaken => 'Това потребителско име вече е заето.';

  @override
  String get errUsernameInvalid => 'Невалидно потребителско име.';

  @override
  String get errFriendAlreadyLinked =>
      'Този приятел вече е свързан с друг контакт.';

  @override
  String get errDuplicate => 'Този елемент вече съществува.';

  @override
  String get errFileTooLarge => 'Файлът е твърде голям (макс. 10 MB).';

  @override
  String get errBadCredentials => 'Грешен имейл или парола.';

  @override
  String get errEmailNotConfirmed =>
      'Първо потвърдете имейл адреса си (чрез връзката в писмото).';

  @override
  String get errEmailTaken => 'Вече има профил с този имейл.';

  @override
  String get errWeakPassword => 'Паролата трябва да съдържа поне 8 знака.';

  @override
  String get errRateLimit =>
      'Твърде много опити, опитайте отново след няколко минути.';

  @override
  String get errSignupsDisabled => 'Регистрациите са изключени.';

  @override
  String get errInvalidEmail => 'Невалиден имейл адрес.';

  @override
  String get errSamePassword => 'Изберете парола, различна от старата.';

  @override
  String get errLinkExpired => 'Невалидна или изтекла връзка.';

  @override
  String get errNotFriends => 'Този човек не е сред приятелите ви в SeeU.';

  @override
  String get errNoLongerFriends => 'Вече не сте приятели в SeeU.';

  @override
  String get errRdvNotFound => 'Срещата не е намерена.';

  @override
  String get errInviteNotFound => 'Поканата не е намерена.';

  @override
  String get errRdvGone => 'Тази среща вече не съществува.';

  @override
  String get errRdvCancelled => 'Тази среща е отменена.';

  @override
  String get errWaveAlready => 'Вече дадохте знак на този човек днес.';

  @override
  String get errAlreadyAnswered => 'Вече отговорихте на тази покана.';

  @override
  String get errBadAnswer => 'Невалиден отговор.';

  @override
  String get errRequestNotFound => 'Заявката не е намерена.';

  @override
  String get errNotOrganizer => 'Само организаторът може да направи това.';

  @override
  String get errPublicNotAllowed =>
      'Все още нямате достъп до публичните събития.';

  @override
  String get errSlotsClosed => 'Изборът на час приключи.';

  @override
  String get errSlotsNotAllowed =>
      'Не може да се предлагат няколко часа за публично събитие.';

  @override
  String get errEventNotVisible => 'Това събитие не е достъпно.';

  @override
  String get errBlocked => 'Действието е невъзможно с този човек.';

  @override
  String get errChatReadOnly => 'Само организаторът може да публикува тук.';

  @override
  String get errPhotosOrganizerOnly =>
      'Само организаторът може да добавя снимки.';

  @override
  String get errNotParticipant =>
      'Присъединете се към събитието, за да участвате.';

  @override
  String get errTooManySlots => 'Най-много 10 предложения за час.';

  @override
  String errContactsAddedBeforeError(int n, Object error) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n контакта са добавени преди грешката: $error',
      one: '1 контакт е добавен преди грешката: $error',
    );
    return '$_temp0';
  }

  @override
  String get errDeleteAccountFailed =>
      'Изтриването е невъзможно в момента. Опитайте по-късно.';

  @override
  String get errLinkOtherDevice =>
      'Тази връзка трябва да се отвори на устройството, от което сте я поискали. Отворете имейла там или поискайте нова връзка от това устройство.';

  @override
  String get tabHome => 'Начало';

  @override
  String get tabContacts => 'Контакти';

  @override
  String get tabHistory => 'История';

  @override
  String get tabSettings => 'Настройки';

  @override
  String get back => 'Назад';

  @override
  String get retry => 'Опитайте отново';

  @override
  String get cancel => 'Отказ';

  @override
  String get clear => 'Изчистване';

  @override
  String get add => 'Добавяне';

  @override
  String get pickDate => 'Изберете дата';

  @override
  String get notSeenYet => 'Още не сте се виждали';

  @override
  String seenOn(String date) {
    return 'Видяхте се на $date';
  }

  @override
  String get soonPill => '★ Скоро';

  @override
  String get seeuFriend => 'Приятел в SeeU';

  @override
  String get freqCustom => 'По избор';

  @override
  String get categoryOther => 'Друга…';

  @override
  String get categoryHint => 'Напр. Съседи, Спорт…';

  @override
  String get pushChannelName => 'Напомняния от SeeU';

  @override
  String get pushChannelDesc =>
      'Напомняния, срещи и активност на приятелите ви';

  @override
  String get quickNewRdv => 'Нова среща';

  @override
  String get quickNewContact => 'Нов контакт';

  @override
  String get historyTitle => 'История';

  @override
  String get historyList => 'Списък';

  @override
  String get historyMonth => 'Месец';

  @override
  String get historyEmptyTitle => 'Все още няма срещи';

  @override
  String get historyEmptyMessage =>
      'Тук ще се появяват състоялите се и отменените срещи.';

  @override
  String get filterAll => 'Всички';

  @override
  String get filterDone => 'Състояли се';

  @override
  String get filterCancelled => 'Отменени';

  @override
  String get historySearchHint => 'Търсене (контакт, заглавие, място)';

  @override
  String get noResults => 'Няма резултати';

  @override
  String historyCounts(int nMet, int nCancelled) {
    String _temp0 = intl.Intl.pluralLogic(
      nMet,
      locale: localeName,
      other: '$nMet срещи',
      one: '1 среща',
    );
    String _temp1 = intl.Intl.pluralLogic(
      nCancelled,
      locale: localeName,
      other: '$nCancelled отменени',
      one: '1 отменена',
    );
    return '$_temp0 · $_temp1';
  }

  @override
  String get prevMonth => 'Предишен месец';

  @override
  String get nextMonth => 'Следващ месец';

  @override
  String get loading => 'Зареждане…';

  @override
  String get calendarNoneThisMonth => 'Няма срещи този месец.';

  @override
  String calendarMetInMonth(int n, Object month) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n срещи през $month',
      one: '1 среща през $month',
    );
    return '$_temp0';
  }

  @override
  String calendarDayEvents(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n срещи',
      one: '1 среща',
    );
    return '$_temp0';
  }

  @override
  String get dayNoEvents => 'Няма срещи за този ден';

  @override
  String dayMetCount(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n срещи през този ден',
      one: '1 среща през този ден',
      zero: 'Няма срещи през този ден',
    );
    return '$_temp0';
  }

  @override
  String get rsvpToastAccepted => 'Срещата е приета';

  @override
  String get rsvpToastDeclined => 'Поканата е отказана';

  @override
  String get rsvpToastPending => 'Отбелязано като „може би“';

  @override
  String get rsvpDecline => 'Отказ';

  @override
  String get rsvpAccept => 'Приемане';

  @override
  String get rsvpMaybe => 'Може би';

  @override
  String get statusFutureTitle => 'Тази среща е планирана за по-късно';

  @override
  String statusFutureMessage(String when) {
    return 'Планирана е за $when. Да се отбележи ли все пак като състояла се?';
  }

  @override
  String get statusFutureConfirm => 'Да, състоя се';

  @override
  String get statusToastDone => 'Срещата е потвърдена';

  @override
  String get statusToastDoneReset =>
      'Срещата е потвърдена: датата на последното виждане е обновена';

  @override
  String get statusToastCancelled => 'Срещата е отменена';

  @override
  String get statusToastPlanned => 'Срещата отново е планирана';

  @override
  String get statusSetPlanned => 'Връщане като планирана';

  @override
  String get statusSetDone => 'Отбелязване като минала';

  @override
  String get statusSetCancelled => 'Отмяна';

  @override
  String inviteSharesMeetup(String name) {
    return '$name споделя среща с вас';
  }

  @override
  String inviteProposes(String name) {
    return '$name ви предлага среща';
  }

  @override
  String get inviteTentativeHint =>
      'Вече е в календара ви като „може би“. Приятелят ви ще бъде уведомен само ако приемете или откажете.';

  @override
  String get signOut => 'Изход';

  @override
  String get offlineTitle => 'Няма интернет';

  @override
  String get offlineMessage =>
      'SeeU се нуждае от интернет връзка, за да работи. Проверете мрежата си и опитайте отново.';

  @override
  String get pageNotFound => 'Страницата не е намерена';

  @override
  String get pageNotFoundMessage =>
      'Тази страница не съществува или вече я няма.';

  @override
  String get backHome => 'Към началото';

  @override
  String get maybeDeleted => 'Възможно е да е изтрито.';

  @override
  String get photoAdd => 'Добавяне на снимка';

  @override
  String get photoTake => 'Заснемане на снимка';

  @override
  String get photoGallery => 'Избор от галерията';

  @override
  String get photoAccessDenied =>
      'Няма достъп до снимките. Разрешете го в настройките на телефона.';

  @override
  String get photoEmpty => 'Добавете снимки от общите ви моменти.';

  @override
  String get photoDeleteTitle => 'Да се изтрие ли снимката?';

  @override
  String get irreversible => 'Това действие е необратимо.';

  @override
  String get delete => 'Изтриване';

  @override
  String get photoDeleted => 'Снимката е изтрита';

  @override
  String get close => 'Затваряне';

  @override
  String get pushEnabledToast => 'Известията са включени 🎉';

  @override
  String get pushBlockedTitle => 'Известията са блокирани';

  @override
  String get pushEnableTitle => 'Включете напомнянията';

  @override
  String get pushBlockedMessage =>
      'Разрешете ги в настройките на телефона (Известия → SeeU) или включете напомняния по имейл в Настройките на приложението.';

  @override
  String get pushEnableMessage =>
      'Получавайте известие, когато е време да се свържете с някого и преди всяка среща.';

  @override
  String get openPhoneSettings => 'Отваряне на настройките';

  @override
  String get seeuSettings => 'Настройки на SeeU';

  @override
  String get enable => 'Включване';

  @override
  String get languageTitle => 'Език';

  @override
  String get languageSystem => 'Езикът на телефона';

  @override
  String get tagline => 'Не забравяйте хората, които искате да видите отново.';

  @override
  String get configMissing =>
      'Липсва конфигурация: стартирайте приложението с --dart-define-from-file=config/env.json (SUPABASE_URL и SUPABASE_PUBLISHABLE_KEY).';

  @override
  String get errAccountExists =>
      'Вече има профил с този имейл. Влезте или използвайте „Забравена парола“.';

  @override
  String get checkMailboxTitle => 'Проверете пощата си';

  @override
  String checkMailboxText(String email) {
    return 'Изпратихме връзка за потвърждение на $email. Отворете я, за да активирате профила си (проверете и в спама).';
  }

  @override
  String get magicSentTitle => 'Връзката е изпратена';

  @override
  String magicSentText(String email) {
    return 'Отворете връзката, получена на $email, за да влезете (проверете и в спама).';
  }

  @override
  String get resetSentTitle => 'Имейлът е изпратен';

  @override
  String resetSentText(String email) {
    return 'Ако съществува профил за $email, ще получите връзка за избор на нова парола.';
  }

  @override
  String get loginTab => 'Вход';

  @override
  String get signupTab => 'Регистрация';

  @override
  String get magicLink => 'Магическа връзка';

  @override
  String get forgotPassword => 'Забравена парола';

  @override
  String get magicLinkHelp => 'Получете връзка за вход по имейл, без парола.';

  @override
  String get forgotHelp =>
      'Въведете имейла си: ще получите връзка за избор на нова парола.';

  @override
  String get firstNameLabel => 'Име (видимо за другите)';

  @override
  String get nameExample => 'Напр. Андреа';

  @override
  String get emailLabel => 'Имейл';

  @override
  String get emailHint => 'vie@primer.bg';

  @override
  String get passwordLabel => 'Парола';

  @override
  String get passwordMin => 'Поне 8 знака';

  @override
  String get hidePassword => 'Скриване на паролата';

  @override
  String get showPassword => 'Показване на паролата';

  @override
  String get signIn => 'Вход';

  @override
  String get createAccount => 'Създаване на профил';

  @override
  String get getLink => 'Получаване на връзка';

  @override
  String get sendLink => 'Изпращане на връзка';

  @override
  String get forgotPasswordQ => 'Забравена парола?';

  @override
  String get getMagicLink => 'Получаване на магическа връзка по имейл';

  @override
  String get completeProfileTitle => 'Попълнете профила си';

  @override
  String get completeProfileSub =>
      'Приятелите ви ще ви намират по потребителското име.';

  @override
  String get displayName => 'Показвано име';

  @override
  String get displayNameHint => 'Това виждат приятелите ви.';

  @override
  String get birthDate => 'Дата на раждане';

  @override
  String get birthDateHint => 'По желание. Видима само за приятелите ви.';

  @override
  String get continueLabel => 'Напред';

  @override
  String signedInAs(String email) {
    return 'Влезли сте като $email';
  }

  @override
  String get passwordUpdated => 'Паролата е обновена';

  @override
  String get newPassword => 'Нова парола';

  @override
  String get backToLogin => 'Към входа';

  @override
  String get confirmPassword => 'Потвърдете паролата';

  @override
  String get passwordsDiffer => 'Двете пароли са различни.';

  @override
  String get save => 'Запазване';

  @override
  String get usernameLabel => 'Потребителско име';

  @override
  String usernameAvailable(String username) {
    return '@$username е свободно';
  }

  @override
  String get usernameCheckFailed => 'Проверката е невъзможна в момента.';

  @override
  String get usernamePlaceholder => 'ime.familiya';

  @override
  String nowFriendsWith(String name) {
    return 'Вече сте приятели с $name';
  }

  @override
  String get requestDeclined => 'Заявката е отказана';

  @override
  String get requestCancelled => 'Заявката е отменена';

  @override
  String get contactsTitle => 'Контакти';

  @override
  String get importContacts => 'Импортиране на контакти';

  @override
  String get friendsWithoutCard => 'Приятели в SeeU без картичка';

  @override
  String get tryAnotherSearch => 'Опитайте с друго търсене.';

  @override
  String get groupOverdue => 'Закъснели';

  @override
  String get groupThisWeek => 'Тази седмица';

  @override
  String get groupUpToDate => 'Навреме';

  @override
  String get addSeeuFriend => 'Добавяне на приятел в SeeU';

  @override
  String get addContact => 'Създаване на контакт';

  @override
  String get rdvInvitations => 'Покани за среща';

  @override
  String get friendRequestsReceived => 'Получени заявки за приятелство';

  @override
  String get sentYouARequest => 'Ви изпрати заявка';

  @override
  String get friendRequestsSent => 'Изпратени заявки за приятелство';

  @override
  String get waitingForAnswer => 'Изчаква се';

  @override
  String get noContactsTitle => 'Все още няма контакти';

  @override
  String get noContactsMessage =>
      'Добавете хората, които искате да виждате редовно. Тези, които са в SeeU, могат да станат ваши приятели: общи срещи и снимки.';

  @override
  String get importFromPhone => 'Импортиране от телефона';

  @override
  String get contactsSearchHint =>
      'Търсене (име, категория, бележки, @приятел)';

  @override
  String nContacts(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n контакта',
      one: '1 контакт',
    );
    return '$_temp0';
  }

  @override
  String nFriends(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n приятели',
      one: '1 приятел',
    );
    return '$_temp0';
  }

  @override
  String nOverdue(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n закъснели',
      one: '1 закъснял',
    );
    return '$_temp0';
  }

  @override
  String get sortDue => 'По срок';

  @override
  String get sortName => 'Име';

  @override
  String get notInContactsYet => 'още не е в контактите ви';

  @override
  String markSeenTitle(String name) {
    return 'Видяхте се с $name';
  }

  @override
  String snoozeTitle(String name) {
    return 'Отлагане за $name';
  }

  @override
  String get seeSoonTitle => 'За скорошна среща';

  @override
  String get seeSoonSub =>
      'Изберете някого, когото искате да видите, без да чакате края на периода. Ще остане най-горе в списъка до следващото ви виждане.';

  @override
  String meetingSaved(String name) {
    return 'Виждането с $name е запазено';
  }

  @override
  String get whenDidYouSee => 'Кога се видяхте?';

  @override
  String get noteOptional => 'Бележка';

  @override
  String get noteHint => 'Спомен, подробност за запомняне…';

  @override
  String get markSeenHelp =>
      'Датата на последното виждане и следващият срок ще се обновят автоматично. Виждането ще се появи в историята.';

  @override
  String get saveMeeting => 'Запазване на виждането';

  @override
  String snoozedUntil(String date) {
    return 'Напомнянето е отложено за $date';
  }

  @override
  String get remindMeIn => 'Напомнете ми по-късно, след:';

  @override
  String get orOnDate => 'Или на точна дата';

  @override
  String get snooze => 'Отлагане';

  @override
  String addedToSeeSoon(String name) {
    return '$name е в списъка „за скорошна среща“';
  }

  @override
  String get searchContact => 'Търсене на контакт…';

  @override
  String get allAlreadyInList => 'Всичките ви контакти вече са в списъка.';

  @override
  String get noMatchingContact => 'Няма съвпадащ контакт.';

  @override
  String ageSuffix(int n) {
    return '($n г.)';
  }

  @override
  String get birthdayToday => 'Днес има рожден ден!';

  @override
  String get birthdayTomorrow => 'Рожден ден утре';

  @override
  String birthdayInDays(int n) {
    return 'Рожден ден след $n дни';
  }

  @override
  String get contactNotFound => 'Контактът не е намерен';

  @override
  String get seeMyContacts => 'Към контактите ми';

  @override
  String get edit => 'Редактиране';

  @override
  String get removedFromSeeSoon => 'Премахнато от списъка „за скорошна среща“';

  @override
  String get addedToSeeSoonHome =>
      'Добавено в списъка „за скорошна среща“ в началото';

  @override
  String get deleteContactTitle => 'Да се изтрие ли този контакт?';

  @override
  String get deleteContactMessage =>
      'Срещите и снимките с него също ще бъдат изтрити. Това действие е необратимо.';

  @override
  String get contactDeleted => 'Контактът е изтрит';

  @override
  String get friendPill =>
      'Приятел в SeeU · можете да споделяте срещи и снимки';

  @override
  String get lastMeeting => 'Последно виждане';

  @override
  String get notRecordedYet => 'Още не е отбелязано';

  @override
  String get nextDue => 'Следващ срок';

  @override
  String get snoozedSuffix => '(отложено)';

  @override
  String get frequency => 'Честота';

  @override
  String get planRdv => 'Планиране на среща';

  @override
  String get seenToday => 'Видяхме се';

  @override
  String get inSeeSoonRemove => 'В „за скорошна среща“ · премахване';

  @override
  String get information => 'Информация';

  @override
  String bornOn(String date) {
    return 'Дата на раждане: $date';
  }

  @override
  String get rdvSection => 'Срещи';

  @override
  String get noRdvWithContact => 'Все още няма срещи с този контакт.';

  @override
  String get upcoming => 'Предстоящи';

  @override
  String get past => 'Минали';

  @override
  String get gallery => 'Галерия';

  @override
  String get deleteContact => 'Изтриване на контакта';

  @override
  String get linkToFriend => 'Свързване с приятел в SeeU';

  @override
  String get linkedToAccount => 'Свързан с профил в SeeU';

  @override
  String get friendCanShare =>
      'Можете да изпращате срещите си и да споделяте снимки.';

  @override
  String get wantToMeet => 'Искам да се видим';

  @override
  String wantToMeetSent(String name) {
    return '$name знае, че искате да се видите 👋';
  }

  @override
  String get manage => 'Управление';

  @override
  String get editContact => 'Редактиране на контакта';

  @override
  String get nameRequired => 'Името е задължително.';

  @override
  String get frequencyMin => 'Честотата трябва да е поне 1.';

  @override
  String get contactAdded => 'Контактът е добавен';

  @override
  String get contactUpdated => 'Контактът е обновен';

  @override
  String get newContact => 'Нов контакт';

  @override
  String get addTheContact => 'Създаване на контакта';

  @override
  String get change => 'Промяна';

  @override
  String get remove => 'Премахване';

  @override
  String get name => 'Име';

  @override
  String get nameHintFull => 'Напр. Мария Петрова';

  @override
  String get categories => 'Категории';

  @override
  String get categoriesHint => 'По желание · може повече от една';

  @override
  String get lastMeetingOptional =>
      'По желание. Без дата периодът започва днес.';

  @override
  String get noMeetingRecorded => 'Още няма отбелязано виждане';

  @override
  String nextDueInline(String date) {
    return 'Следващ срок: $date';
  }

  @override
  String get phone => 'Телефон';

  @override
  String get phoneHint => 'Напр. 088 123 4567';

  @override
  String get emailExample => 'Напр. maria@primer.bg';

  @override
  String get birthday => 'Рожден ден';

  @override
  String get notes => 'Бележки';

  @override
  String get notesHint => 'Интереси, деца, последна тема на разговор…';

  @override
  String get requiredFields => '* задължителни полета';

  @override
  String get importReadFailed =>
      'Контактите на това устройство не могат да бъдат прочетени.';

  @override
  String get importAllThere => 'Всички тези контакти вече са в SeeU.';

  @override
  String importRestTitle(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: 'Останалите $n наведнъж',
      one: 'Последният наведнъж',
    );
    return '$_temp0';
  }

  @override
  String importRestFreq(String freq) {
    return 'Честота $freq';
  }

  @override
  String importRestCats(String cats) {
    return 'категории $cats';
  }

  @override
  String importRestLast(String date) {
    return 'последно виждане на $date';
  }

  @override
  String get addAll => 'Добавяне на всички';

  @override
  String get ignoreAllFinish => 'Пропускане на всички и край';

  @override
  String nImported(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n импортирани контакта',
      one: '1 импортиран контакт',
    );
    return '$_temp0';
  }

  @override
  String stepOf(int n) {
    return 'Стъпка $n от 3';
  }

  @override
  String get chooseContacts => 'Изберете контакти';

  @override
  String continueN(int n) {
    return 'Напред ($n)';
  }

  @override
  String get ignore => 'Пропускане';

  @override
  String importN(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: 'Импортиране на $n контакта',
      one: 'Импортиране на 1 контакт',
    );
    return '$_temp0';
  }

  @override
  String get reviewSelection => 'Преглед на избора';

  @override
  String get fromAddressBook => 'От телефонния указател';

  @override
  String get fromAddressBookHelp =>
      'Изберете хората, които да следите в SeeU. След това ще зададете честота за всеки. Нищо не се записва преди последното потвърждение.';

  @override
  String get accessMyContacts => 'Достъп до контактите ми';

  @override
  String get contactsAccessDenied =>
      'SeeU няма достъп до контактите ви. Разрешете го в настройките на телефона и опитайте отново.';

  @override
  String get searchEllipsis => 'Търсене…';

  @override
  String nChosen(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n избрани',
      one: '1 избран',
    );
    return '$_temp0';
  }

  @override
  String get deselectAll => 'Премахване на избора';

  @override
  String get selectAll => 'Избиране на всички';

  @override
  String contactNofM(int n, int nTotal) {
    return 'Контакт $n от $nTotal';
  }

  @override
  String duplicatesSkipped(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n вече съществуващи са пропуснати',
      one: '1 вече съществуващ е пропуснат',
    );
    return '$_temp0';
  }

  @override
  String get optional => 'По желание';

  @override
  String restAtOnce(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: 'Останалите $n наведнъж…',
      one: 'Последният наведнъж…',
    );
    return '$_temp0';
  }

  @override
  String get noneKept => 'Няма избрани контакти.';

  @override
  String nKept(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n избрани контакта',
      one: '1 избран контакт',
    );
    return '$_temp0';
  }

  @override
  String nIgnored(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n пропуснати',
      one: '1 пропуснат',
    );
    return '$_temp0';
  }

  @override
  String removeName(String name) {
    return 'Премахване на $name';
  }

  @override
  String shareAppText(String url) {
    return 'Ела при мен в SeeU, приложението, с което не губим връзка с хората, които обичаме: $url';
  }

  @override
  String linkFriendTitle(String name) {
    return 'Свързване на $name';
  }

  @override
  String get linkFriendSub =>
      'Кой контакт отговаря на този приятел? Неговият период ще започва отначало, когато потвърдите обща среща.';

  @override
  String linkedFriendToContact(String friend, String contact) {
    return '$friend е свързан с контакта $contact';
  }

  @override
  String get createNewContact => 'Създаване на нов контакт';

  @override
  String get searchMyContacts => 'Търсене в контактите ми…';

  @override
  String get alreadyLinked => 'Вече е свързан';

  @override
  String get suggested => 'Предложение';

  @override
  String get contactUnlinked => 'Връзката с контакта е премахната';

  @override
  String removeFriendTitle(String name) {
    return 'Да се премахне ли $name?';
  }

  @override
  String get removeFriendMessage =>
      'Съществуващите контакти и срещи се запазват, но вече няма да можете да си изпращате покани. Чакащите покани се отменят.';

  @override
  String get friendRemoved => 'Приятелят е премахнат';

  @override
  String get proposeRdv => 'Предлагане на среща';

  @override
  String seeContactName(String name) {
    return 'Към контакта $name';
  }

  @override
  String get linkToOtherContact => 'Свързване с друг контакт';

  @override
  String get unlinkContact => 'Премахване на връзката с контакта';

  @override
  String get linkToContact => 'Свързване с контакт';

  @override
  String get removeFromFriends => 'Премахване от приятелите ми';

  @override
  String linkContactToFriendTitle(String name) {
    return 'Свързване на $name с приятел в SeeU';
  }

  @override
  String get linkContactToFriendSub =>
      'Ще можете да изпращате срещите си и да споделяте снимки. Всеки приятел може да е свързан само с един контакт.';

  @override
  String linkedContactToFriend(String contact, String friend) {
    return '$contact е свързан с $friend';
  }

  @override
  String get noSeeuFriendsYet => 'Все още нямате приятели в SeeU.';

  @override
  String get addSeeuFriendLong => 'Добавяне на приятел в SeeU';

  @override
  String linkedTo(String name) {
    return 'Свързан с $name';
  }

  @override
  String get addFriendSub =>
      'Търсете по потребителско име. Приятелите в SeeU споделят срещи и снимки.';

  @override
  String get searchFailed => 'Търсенето е невъзможно';

  @override
  String requestSentTo(String name) {
    return 'Заявката е изпратена до $name';
  }

  @override
  String alreadyInvitedYou(String name) {
    return '$name вече ви беше изпратил(а) покана: сега сте приятели!';
  }

  @override
  String get requestAlreadySent =>
      'Заявката вече е изпратена, изчаква се отговор.';

  @override
  String alreadyFriend(String name) {
    return '$name вече е сред приятелите ви.';
  }

  @override
  String get accountGone => 'Този профил вече не съществува.';

  @override
  String get yourUsername => 'Вашето потребителско име:';

  @override
  String get share => 'Споделяне';

  @override
  String noAccountStartsWith(String handle) {
    return 'Няма профил, който започва с $handle. Проверете изписването или поканете този човек да си създаде профил.';
  }

  @override
  String get sendAppLink => 'Изпращане на връзка към приложението';

  @override
  String get requestSent => 'Заявката е изпратена';

  @override
  String get alreadyInFriends => 'Вече сте приятели';

  @override
  String greetingName(String greeting, String name) {
    return '$greeting, $name 👋';
  }

  @override
  String greetingAlone(String greeting) {
    return '$greeting 👋';
  }

  @override
  String get settings => 'Настройки';

  @override
  String get newRdv => 'Нова среща';

  @override
  String invitationsReceived(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: 'Получени покани',
      one: 'Получена покана',
    );
    return '$_temp0';
  }

  @override
  String statContacts(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: 'контакта',
      one: 'контакт',
    );
    return '$_temp0';
  }

  @override
  String get statOverdue => 'закъснели';

  @override
  String get statUpcoming => 'предстоящи';

  @override
  String get didTheyHappen => 'Състояха ли се?';

  @override
  String get toReconnect => 'Поддържайте връзка';

  @override
  String seeAllN(int n) {
    return 'Вижте всички ($n)';
  }

  @override
  String get addSeeSoon => 'Добавяне на човек за скорошна среща';

  @override
  String get allUpToDate => 'Всичко е наред 🎉';

  @override
  String get allUpToDateMessage =>
      'Засега няма с кого да се свържете. Все пак ви се иска да видите някого? Добавете го с бутона +.';

  @override
  String get birthdaysThisWeek => 'Рождени дни тази седмица';

  @override
  String inNDays(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: 'след $n дни',
      one: 'утре',
    );
    return '$_temp0';
  }

  @override
  String nYearsOld(int n) {
    return '$n г.';
  }

  @override
  String get nextRdvs => 'Следващи срещи';

  @override
  String get noRdvPlanned => 'Няма планирани срещи';

  @override
  String get noRdvPlannedMessage =>
      'Планирайте време с някого, когото искате да видите.';

  @override
  String get plan => 'Планиране';

  @override
  String moreRdvs(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '+ още $n планирани срещи',
      one: '+ още 1 планирана среща',
    );
    return '$_temp0';
  }

  @override
  String get welcomeTitle => 'Добре дошли в SeeU';

  @override
  String get welcomeMessage =>
      'Добавете хората, които искате да виждате редовно, изберете честота и оставете приложението да ви напомня кога е време да се свържете с тях.';

  @override
  String get addFirstContact => 'Добавяне на първия ми контакт';

  @override
  String birthdayOf(String name) {
    return '🎂 $name има рожден ден!';
  }

  @override
  String turnsToday(int n) {
    return 'Днес става на $n ·';
  }

  @override
  String get wishThem => 'Не забравяйте да поздравите.';

  @override
  String get sendMessage => 'Изпращане на съобщение';

  @override
  String get seen => 'Видяхме се';

  @override
  String removedFromList(String name) {
    return '$name вече не е в списъка';
  }

  @override
  String get backToHome => 'Към началото';

  @override
  String get rdvGeneric => 'Среща';

  @override
  String get deleteRdvTitle => 'Да се изтрие ли тази среща?';

  @override
  String get deleteRdvShared =>
      'Ще бъде изтрита само при вас (приятелите ви запазват своята), а снимките ви ще изчезнат от общата галерия. Това действие е необратимо.';

  @override
  String get deleteRdvPrivate =>
      'Свързаните снимки ще бъдат изтрити. Това действие е необратимо.';

  @override
  String get rdvDeleted => 'Срещата е изтрита';

  @override
  String get didItHappen => 'Състоя ли се тази среща?';

  @override
  String get sharedRdvInfo =>
      'Споделена среща: датата, мястото, заглавието и статусът са еднакви за всички. Бележките ви остават лични.';

  @override
  String get participants => 'Участници';

  @override
  String get noParticipants => 'Няма участници.';

  @override
  String get addToCalendar => 'Добавяне в календара';

  @override
  String get sharedPhotos => 'Споделени снимки';

  @override
  String get photos => 'Снимки';

  @override
  String get photosEmptyShared =>
      'Добавете снимки от този момент: всички участници ще ги виждат.';

  @override
  String get photosEmptyPrivate => 'Добавете снимки от този момент.';

  @override
  String get deleteRdv => 'Изтриване на срещата';

  @override
  String get invitedByFriend => 'Покана от приятел в SeeU';

  @override
  String proposedBy(String name) {
    return '$name ви предложи тази среща';
  }

  @override
  String get rsvpPendingHelp =>
      'Може би: срещата е в календара ви, но приятелят ви още не знае дали ще дойдете.';

  @override
  String get rsvpAcceptedHelp =>
      'Приехте. След като срещата бъде потвърдена, периодът ви с този контакт започва отначало.';

  @override
  String get rsvpDeclinedHelp =>
      'Отказахте: срещата вече не се показва в списъците ви.';

  @override
  String get sharing => 'Споделяне';

  @override
  String get sharingHelp =>
      'Ако приятелят ви приеме, срещата е и при двама ви. След като бъде потвърдена, периодът на всеки започва отначало, а снимките са общи.';

  @override
  String get proposedThisRdv => 'Ви предложи тази среща';

  @override
  String get friendNotInvited => 'Приятел в SeeU · още без покана';

  @override
  String get send => 'Изпращане';

  @override
  String invitationSentTo(String name) {
    return 'Поканата е изпратена до $name';
  }

  @override
  String get invitationPending => 'Поканата е изпратена · изчаква се';

  @override
  String get invitationCancelled => 'Поканата е отменена';

  @override
  String get acceptedShared => 'Прие · споделена среща';

  @override
  String get declinedInvitation => 'Отказа поканата';

  @override
  String get resend => 'Повторно изпращане';

  @override
  String get editRdv => 'Редактиране на срещата';

  @override
  String get chooseOneContact => 'Изберете поне един контакт.';

  @override
  String get rdvUpdated => 'Срещата е обновена';

  @override
  String get meetingRecorded => 'Виждането е запазено';

  @override
  String get rdvPlanned => 'Срещата е планирана';

  @override
  String get inviteSendFailed =>
      'Една покана не беше изпратена: опитайте отново от страницата на срещата.';

  @override
  String invitationsSentN(int n) {
    return 'Поканите са изпратени до $n приятели';
  }

  @override
  String get titleExample => 'Напр. Обяд, кафе, видеоразговор…';

  @override
  String get saveChanges => 'Запазване на промените';

  @override
  String get planTheRdv => 'Планиране на срещата';

  @override
  String get date => 'Дата';

  @override
  String get time => 'Час';

  @override
  String get titleOptional => 'Заглавие (по желание)';

  @override
  String get placeOptional => 'Място';

  @override
  String get placeHint => 'Кафене, адрес, видеоразговор…';

  @override
  String get notesOptional => 'Бележки';

  @override
  String get notesPrivateHint => 'Винаги лични, дори ако срещата е споделена.';

  @override
  String get notesRdvHint => 'Теми за разговор, да не се забравя…';

  @override
  String get status => 'Статус';

  @override
  String get statusHintDone =>
      'Датата на последното виждане с участниците ще бъде обновена.';

  @override
  String get statusHintCancelled => 'Остава в историята като отменена.';

  @override
  String get statusHintPlanned =>
      'Ще получите напомняне преди нея, а после ще можете да я потвърдите.';

  @override
  String get alreadyHappened => 'Тази среща вече се състоя';

  @override
  String get alreadyHappenedHelp =>
      'Отметнете, за да запишете минало виждане: то отива направо в историята и нулира брояча на участниците.';

  @override
  String sendTo(String names) {
    return 'Изпращане до $names';
  }

  @override
  String get shareOffHelp =>
      'Срещата остава само при вас. Можете да я изпратите по-късно от нейната страница.';

  @override
  String get shareDoneHelp =>
      'Приятелят ви ще получи това виждане: ако го приеме, периодът му започва отначало и споделяте снимките.';

  @override
  String get sharePlannedHelp =>
      'Приятелят ви получава покана: ако приеме, срещата е и при двама ви, с обща галерия. Бележките ви остават лични.';

  @override
  String get photosAfterSave =>
      'Ще можете да добавите снимки, след като срещата бъде запазена.';

  @override
  String get kindDueDigest => 'Контакти, с които да се свържете';

  @override
  String get kindBirthday => 'Рожден ден';

  @override
  String get kindRdvReminder => 'Напомняне за среща';

  @override
  String get kindRdvFollowup => 'Проследяване на среща';

  @override
  String get kindFriendRequest => 'Заявка за приятелство';

  @override
  String get kindFriendAccept => 'Приета заявка за приятелство';

  @override
  String get kindRdvInvite => 'Покана за среща';

  @override
  String get kindRdvResponse => 'Отговор на покана';

  @override
  String get kindRdvChange => 'Променена споделена среща';

  @override
  String get kindWave => 'Желание за среща';

  @override
  String get kindTest => 'Тест';

  @override
  String get privacyFooter =>
      'SeeU · Данните ви остават лични: с приятел се споделят само срещите, които му изпращате.';

  @override
  String get profileUpdated => 'Профилът е обновен';

  @override
  String get profile => 'Профил';

  @override
  String get yourFirstName => 'Вашето име';

  @override
  String get birthDateFriendsHint =>
      'Видима само за приятелите ви в SeeU: картичката ви при тях се попълва сама.';

  @override
  String get shareMyHandle => 'Споделяне на моето @';

  @override
  String get emailNeverShown =>
      'Никога не се показва на други потребители, преди да станете приятели';

  @override
  String get timezone => 'Часова зона';

  @override
  String get timezoneHint =>
      'Открива се автоматично, използва се за часа на напомнянията';

  @override
  String get pushDisabledDevice => 'Известията са изключени на това устройство';

  @override
  String get pushEnabledDevice => 'Известията са включени на това устройство';

  @override
  String get pushPermissionDenied =>
      'Няма разрешение: позволете известията в настройките на устройството.';

  @override
  String get testSent => 'Тестовото известие е изпратено';

  @override
  String get pushUnsupported =>
      'Push известията не са налични в тази версия; напомнянията ще се изпращат по имейл.';

  @override
  String get pushBlockedSettings =>
      'Известията са блокирани: разрешете ги в настройките на телефона.';

  @override
  String get pushOnDevice => 'Включени на това устройство';

  @override
  String get disable => 'Изключване';

  @override
  String get pushOffDevice => 'Не са включени на това устройство';

  @override
  String get notifications => 'Известия';

  @override
  String get pushReminders => 'Push напомняния';

  @override
  String get pushRemindersSub =>
      'На всички устройства, на които сте ги включили';

  @override
  String get emailReminders => 'Напомняния по имейл';

  @override
  String get emailRemindersSub =>
      'Използват се, ако никое устройство няма включени push известия';

  @override
  String get dailyHour => 'Час на ежедневното напомняне';

  @override
  String get dailyHourHint =>
      'Едно обобщение на ден с контактите, с които да се свържете';

  @override
  String get notifyLead => 'Предупреждаване';

  @override
  String get leadSameDay => 'В деня на срока';

  @override
  String leadDays(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n дни по-рано',
      one: '1 ден по-рано',
    );
    return '$_temp0';
  }

  @override
  String leadWeeks(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n седмици по-рано',
      one: '1 седмица по-рано',
    );
    return '$_temp0';
  }

  @override
  String get rdvReminderLead => 'Напомняне преди среща';

  @override
  String leadMinutes(int n) {
    return '$n минути по-рано';
  }

  @override
  String leadHours(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n часа по-рано',
      one: '1 час по-рано',
    );
    return '$_temp0';
  }

  @override
  String get leadEve => 'Предния ден (24 ч. по-рано)';

  @override
  String get sendTestNotification => 'Изпращане на тестово известие';

  @override
  String get lastNotifications => 'Последни известия';

  @override
  String get noNotificationsYet => 'Все още няма изпратени известия.';

  @override
  String get channelNone => 'няма';

  @override
  String get application => 'Приложение';

  @override
  String get version => 'Версия';

  @override
  String get exportSubject => 'Експорт от SeeU';

  @override
  String get data => 'Данни';

  @override
  String get importFromPhoneLong => 'Импортиране на контакти от телефона';

  @override
  String get importFromPhoneSub =>
      'От телефонния указател, с преглед на всеки контакт.';

  @override
  String get exportData => 'Експортиране на данните ми';

  @override
  String get exportDataSub => 'Профил, контакти, срещи и списък със снимките.';

  @override
  String get deleteAccountTitle => 'Да се изтрие ли окончателно профилът ви?';

  @override
  String get deleteAccountMessage =>
      'Всичките ви контакти, срещи и снимки ще бъдат изтрити. Това действие е необратимо.';

  @override
  String get deleteMyAccount => 'Изтриване на профила ми';

  @override
  String get accountDeleted => 'Профилът е изтрит';

  @override
  String get account => 'Профил';

  @override
  String get changePassword => 'Смяна на паролата';

  @override
  String get passwordsNoMatch => 'Двете пароли не съвпадат.';

  @override
  String get confirm => 'Потвърждаване';

  @override
  String get visPrivate => 'Лично';

  @override
  String get visContacts => 'С приятели';

  @override
  String get visPublic => 'Публично';

  @override
  String eventBy(String name) {
    return 'Събитие на $name';
  }

  @override
  String get sponsored => 'Спонсорирано';

  @override
  String get dateToChoose => 'Датата се уточнява';

  @override
  String get byYou => 'От вас';

  @override
  String nGoing(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n участници',
      one: '1 участник',
      zero: 'Все още никой',
    );
    return '$_temp0';
  }

  @override
  String get youreGoing => 'Ще ходите';

  @override
  String get homeAgenda => 'Моят календар';

  @override
  String get homeFriends => 'С приятели';

  @override
  String get homeExplore => 'Откриване';

  @override
  String get exploreIntro =>
      'Предстоящите публични събития: концерти, излизания, срещи… Присъединете се към тези, които ви допадат.';

  @override
  String get friendsFeedIntro =>
      'Събитията, които приятелите ви отварят за всички свои приятели. Можете да се присъедините направо.';

  @override
  String get exploreEmptyTitle => 'Все още няма публични събития';

  @override
  String get exploreEmptyMessage =>
      'Върнете се скоро: събитията, отворени за всички, ще се появяват тук.';

  @override
  String get friendsFeedEmptyTitle => 'Няма нищо планирано с приятели';

  @override
  String get friendsFeedEmptyMessage =>
      'Когато приятел създаде събитие „С приятели“, то се появява тук. Създайте и вие!';

  @override
  String get createFriendsEvent => 'Създаване на събитие с приятели';

  @override
  String get loadMore => 'Вижте още';

  @override
  String get exploreSearchHint => 'Търсене (заглавие, място, @организатор)';

  @override
  String get slotsAtLeastTwo => 'Предложете поне два различни часа.';

  @override
  String get proposeSlots => 'Предлагане на тези часове';

  @override
  String get whoCanSee => 'Кой може да го вижда?';

  @override
  String get memberEditHint =>
      'Участвате в това събитие: само организаторът може да промени датата, мястото или да го отмени. Бележките, контактите и статусът остават ваши.';

  @override
  String get withWhomOptional => 'С кого?';

  @override
  String get withWhomHint =>
      'Контактите ви, които идват: броячът им започва отначало, след като събитието мине.';

  @override
  String get oneDate => 'Една дата';

  @override
  String get severalSlots => 'Няколко часа';

  @override
  String get descriptionLabel => 'Описание';

  @override
  String get descriptionHint => 'Видимо за всички, които виждат събитието.';

  @override
  String get descriptionPlaceholder => 'Програма, какво да се донесе…';

  @override
  String get statusHintCancelledAll =>
      'Събитието се отменя за всички участници.';

  @override
  String get shareSlotsHelp =>
      'Приятелите ви получават предложените часове и посочват кога са свободни. След това вие избирате датата.';

  @override
  String get contactsBroadcastHint =>
      'Всичките ви приятели в SeeU ще бъдат уведомени и ще могат да се присъединят.';

  @override
  String get publicPhotosHint =>
      'Публично събитие: само вие ще можете да публикувате съобщения и снимки.';

  @override
  String get publicReserved => 'Засега само за проверени организатори.';

  @override
  String get visPrivateHelp =>
      'По подразбиране. Само хората, които каните; никога в профила ви или в „Откриване“.';

  @override
  String get visContactsHelp =>
      'Всичките ви приятели в SeeU го виждат и могат да се присъединят.';

  @override
  String get visPublicHelp =>
      'Всеки може да го види и да се присъедини без покана, включително от публичния ви профил.';

  @override
  String get slotsLabel => 'Предложени часове';

  @override
  String get slotsHint =>
      'Всеки участник посочва дали е свободен; след това вие избирате най-добрия час.';

  @override
  String get addSlot => 'Добавяне на час';

  @override
  String get slotsPollTitle => 'Кога сте свободни?';

  @override
  String get slotsPollHelp => 'За всеки час: ✓ мога, ? може би, ✗ не мога.';

  @override
  String get slotYes => 'Мога';

  @override
  String get slotMaybe => 'Може би';

  @override
  String get slotNo => 'Не мога';

  @override
  String get slotMaybeShort => 'може би';

  @override
  String slotCounts(int nYes, int nMaybe) {
    return '$nYes могат · $nMaybe може би';
  }

  @override
  String get choose => 'Избор';

  @override
  String chooseSlotTitle(String when) {
    return 'Да се определи ли датата на $when?';
  }

  @override
  String get chooseSlotMessage =>
      'Гласуването приключва и всички участници се уведомяват за избраната дата.';

  @override
  String get chooseThisSlot => 'Избор на този час';

  @override
  String get slotChosen => 'Датата е избрана, участниците са уведомени';

  @override
  String get slotsNoVotes => 'Все още няма отговори';

  @override
  String get bestSlot => 'Най-добър час';

  @override
  String get bestSlotsTie => 'Най-добри часове (наравно)';

  @override
  String get slotsWaitOrganizer =>
      'Гостите ви ще посочат кога са свободни. Ще бъдете уведомени и тогава ще изберете датата.';

  @override
  String get slotsWaitMember =>
      'Посочете кога сте свободни: след това организаторът ще избере датата.';

  @override
  String get slotsOrganizerDecides =>
      'Организаторът ще избере окончателната дата.';

  @override
  String get eventMuted => 'Известията за това събитие са спрени';

  @override
  String get eventUnmuted => 'Известията за това събитие са включени отново';

  @override
  String personMuted(String name) {
    return 'Събитията и съобщенията от $name са скрити';
  }

  @override
  String personUnmuted(String name) {
    return '$name вече не е скрит(а)';
  }

  @override
  String blockTitle(String name) {
    return 'Да се блокира ли $name?';
  }

  @override
  String get blockMessage =>
      'Вече няма да сте приятели, няма да виждате събитията и съобщенията на този човек и няма да можете да се намирате или каните. Можете да го отблокирате в Настройките.';

  @override
  String get block => 'Блокиране';

  @override
  String blocked(String name) {
    return '$name е блокиран(а)';
  }

  @override
  String mutePerson(String name) {
    return 'Скриване на събитията на $name';
  }

  @override
  String unmutePerson(String name) {
    return 'Показване отново на $name';
  }

  @override
  String blockName(String name) {
    return 'Блокиране на $name';
  }

  @override
  String get announcements => 'Съобщения от организатора';

  @override
  String get chat => 'Чат';

  @override
  String get announceEmptyOrganizer =>
      'Публикувайте съобщения: всички потвърдени участници ще бъдат уведомени.';

  @override
  String get announceEmpty => 'Все още няма съобщения от организатора.';

  @override
  String get chatEmpty => 'Все още няма съобщения. Започнете разговора!';

  @override
  String get openAnnouncements => 'Към съобщенията';

  @override
  String get openChat => 'Отваряне на чата';

  @override
  String nNew(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n нови',
      one: '1 ново',
    );
    return '$_temp0';
  }

  @override
  String get deleteMessage => 'Изтриване на съобщението';

  @override
  String get announceHint => 'Съобщение за участниците…';

  @override
  String get messageHint => 'Вашето съобщение…';

  @override
  String get announceReadOnly =>
      'Тук публикува само организаторът. Ако ще ходите, ще получавате известие за всяко съобщение.';

  @override
  String get chatJoinToPost => 'Присъединете се към събитието, за да пишете.';

  @override
  String get moreActions => 'Още действия';

  @override
  String get muteEvent => 'Спиране на известията за това събитие';

  @override
  String get unmuteEvent => 'Включване на известията за това събитие';

  @override
  String get joinedToast => 'Отбелязано, ще ходите!';

  @override
  String get notGoingToast => 'Отбелязано, няма да ходите';

  @override
  String organizedBy(String name) {
    return 'Организатор: $name';
  }

  @override
  String get eventCancelledInfo => 'Това събитие е отменено от организатора.';

  @override
  String get joinToVote => 'Присъединете се, за да посочите кога сте свободни';

  @override
  String get areYouComing => 'Ще дойдете ли?';

  @override
  String get joinPublicHint =>
      '„Може би“ го добавя в календара ви без ангажимент. Ако ще ходите, ще получавате съобщенията на организатора.';

  @override
  String get joinFriendsHint =>
      'Организаторът се уведомява, когато потвърдите. „Може би“ го добавя в календара ви без ангажимент.';

  @override
  String get moderationTitle => 'Скрити и блокирани';

  @override
  String get moderationIntro =>
      'Скриването спира известията и маха събитията от списъците. Блокирането прекъсва всякакъв контакт с човека.';

  @override
  String get mutedPeopleAndEvents => 'Скрити хора и събития';

  @override
  String get nothingMuted => 'Няма нищо скрито.';

  @override
  String get eventsMuted => 'събитията и съобщенията са скрити';

  @override
  String get unmute => 'Показване отново';

  @override
  String get blockedPeople => 'Блокирани хора';

  @override
  String get nobodyBlocked => 'Няма блокирани хора.';

  @override
  String get unblock => 'Отблокиране';

  @override
  String unblocked(String name) {
    return '$name е отблокиран(а)';
  }

  @override
  String get unblockHint =>
      'Отблокирането не възстановява приятелството: ще трябва да изпратите нова заявка.';

  @override
  String get mutedAndBlocked => 'Скрити и блокирани';

  @override
  String get mutedAndBlockedSub =>
      'Хора и събития, които сте скрили или блокирали.';

  @override
  String get leaveEventTitle =>
      'Да се премахне ли това събитие от календара ви?';

  @override
  String get leaveEventMessage =>
      'Вече няма да участвате и снимките ви ще изчезнат от общата галерия. Ще можете да се присъедините отново, ако събитието още е видимо.';

  @override
  String get removeFromAgenda => 'Премахване от календара ми';

  @override
  String get myContactsInEvent => 'Моите контакти';

  @override
  String get photosEmptyPublicMember =>
      'Организаторът ще споделя тук снимките от събитието.';

  @override
  String get you => 'Вие';

  @override
  String get organizer => 'Организатор';

  @override
  String andNMore(int n) {
    return 'и още $n';
  }

  @override
  String get kindEventNew => 'Ново събитие с приятели';

  @override
  String get kindEventJoin => 'Участник във ваше събитие';

  @override
  String get kindEventMessage => 'Съобщение в събитие';

  @override
  String get kindEventAnnouncement => 'Съобщение от организатор';

  @override
  String get deleteRdvOrganizerPlanned =>
      'Вие сте организаторът: събитието ще бъде отменено за всички участници (те ще бъдат уведомени) и премахнато от календара ви.';

  @override
  String get availabilitySaved => 'Отговорите са запазени';

  @override
  String get availabilitySentGoing =>
      'Отговорите са изпратени: отбелязани сте като участник';

  @override
  String get availabilitySentDeclined =>
      'Отказахте събитието, организаторът е уведомен';

  @override
  String get confirmAvailabilityTitle => 'Да се изпратят ли отговорите ви?';

  @override
  String unansweredAsMaybe(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n часа без отговор ще се броят за „може би“.',
      one: '1 час без отговор ще се брои за „може би“.',
    );
    return '$_temp0';
  }

  @override
  String get confirmAndDecline => 'Отказване на събитието';

  @override
  String get confirmAvailability => 'Потвърждаване на отговорите ми';

  @override
  String get leaveWithoutSending => 'Изход без изпращане';

  @override
  String get outcomeGoing =>
      'Свободни сте поне веднъж: ще бъдете отбелязани като участник и организаторът ще бъде уведомен.';

  @override
  String get outcomeDeclined =>
      'Никой час не ви е удобен: събитието ще бъде отказано и организаторът ще бъде уведомен.';

  @override
  String get outcomeMaybe =>
      'Засега нищо сигурно: събитието остава „може би“, без да се уведомява организаторът.';

  @override
  String get yourAnswer => 'Вашият отговор:';

  @override
  String get availabilitySent => 'Отговорите са изпратени';

  @override
  String get notSentYet => 'не е изпратено';

  @override
  String get severalSlotsProposed => 'Предложени са няколко часа';

  @override
  String get giveAvailability => 'Посочване кога съм свободен/а';

  @override
  String get slotsInviteHint =>
      'Отворете събитието, за да отговорите за всеки час.';

  @override
  String get guestsCanInvite => 'Гостите могат да канят други хора';

  @override
  String get guestsCanInviteHelp =>
      'В противен случай само вие можете да добавяте участници или да споделяте връзка за покана.';

  @override
  String blockContactDeleted(String name) {
    return 'Контактът ви „$name“ също ще бъде изтрит: повече няма да получавате напомняния за него.';
  }

  @override
  String blockedAndDeleted(String name) {
    return '$name е блокиран(а), а контактът е изтрит';
  }

  @override
  String get demoAds => 'Демонстрационни реклами';

  @override
  String get demoAdsHelp =>
      'Показва фалшиви партньори и реклами, за да се прецени как изглеждат (режим за разработка).';

  @override
  String get adCta => 'Научете повече';

  @override
  String get earlierMessages => 'Предишни съобщения';

  @override
  String get tagPersonal => '(лично)';

  @override
  String get tagShared => '(споделено)';

  @override
  String get titleRequired => 'Дайте заглавие на срещата';

  @override
  String get descriptionHintAll => 'Видимо за всички участници.';

  @override
  String get editFrequency => 'Промяна на честотата';

  @override
  String frequencySheetSub(String name) {
    return 'Колко често искате да се виждате с $name?';
  }

  @override
  String get frequencyUpdated => 'Честотата е обновена';

  @override
  String get organizedByYou => 'Организирано от вас';

  @override
  String get youAreGuest => 'Гост';

  @override
  String get filterMine => 'Организирани от вас';

  @override
  String get filterInvited => 'Покани';

  @override
  String get noMineUpcoming => 'Няма срещи, организирани от вас.';

  @override
  String get noInvitedUpcoming => 'Няма предстоящи покани.';

  @override
  String get notOnSeeu => 'Не е в SeeU';

  @override
  String notOnSeeuAddedBy(String name) {
    return 'Не е в SeeU · добавено от $name';
  }

  @override
  String get memberPending => 'Може би';

  @override
  String get inviteFriend => 'Покана';

  @override
  String get peopleLegend =>
      'Сива икона: без профил в SeeU. Само приятелите в SeeU получават поканата и виждат чата и снимките.';

  @override
  String get leftEvent => 'Напусна срещата';

  @override
  String get reinvite => 'Нова покана';

  @override
  String get phaseUpcoming => 'Предстои';

  @override
  String get phaseNow => 'В момента';

  @override
  String get phasePast => 'Минала';

  @override
  String get keepInTouchHelp =>
      'Напомняния според честотата, избрана за всеки контакт. Още нищо не е уговорено: планирайте среща или отбележете, че сте се видели.';

  @override
  String get usernameFixed =>
      'Потребителското ви име не може да се променя: по него ви намират приятелите ви.';

  @override
  String get slotsPollHelpOrganizer =>
      'Вие предложихте тези часове: броите се за свободни във всеки от тях. Ето отговорите на участниците.';

  @override
  String get slotNoAnswerYet => 'Още няма отговор';

  @override
  String slotYesCount(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n могат',
      one: '1 може',
    );
    return '$_temp0';
  }

  @override
  String slotMaybeCount(int n) {
    return '$n може би';
  }

  @override
  String slotNoCount(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n не могат',
      one: '1 не може',
    );
    return '$_temp0';
  }

  @override
  String get slotsOrganizerOnlyFree =>
      'Предлагайте само часове, в които сте свободни: броите се за свободни във всеки от тях.';

  @override
  String findContactOnSeeu(String name) {
    return '$name в SeeU';
  }

  @override
  String findContactOnSeeuSub(String name) {
    return 'Потърсете по @потребителско име: щом заявката бъде приета, картичката на $name се свързва и предстоящите ви общи срещи се споделят.';
  }

  @override
  String get friendRequestPending =>
      'Изпратена заявка за приятелство в SeeU · изчаква се';

  @override
  String friendRequestPendingHelp(String name) {
    return 'Щом $name приеме, картичката се свързва и предстоящите ви срещи се споделят.';
  }

  @override
  String get cancelRequest => 'Отмяна на заявката';

  @override
  String get findOnSeeu => 'Още не сте приятели: търсене по @потребителско име';

  @override
  String get avatarHint =>
      'Видима за приятелите ви и участниците в срещите ви.';

  @override
  String get avatarUpdated => 'Профилната снимка е обновена';

  @override
  String get avatarRemoved => 'Профилната снимка е премахната';

  @override
  String get errBadLink =>
      'Тази връзка не е валидна (напр. www.primer.bg или primer.com/stranica).';

  @override
  String get linkLabel => 'Връзка';

  @override
  String get linkHint => 'Билети, меню, страница на събитието…';

  @override
  String get placeSearchHint => 'Бар, ресторант, адрес… или свободен текст';

  @override
  String get placeFreeTextHint =>
      'Няма го в списъка? Просто оставете своя текст.';

  @override
  String get placeSearchFailed =>
      'Търсенето на места не е налично: текстът ви ще се запази както е.';

  @override
  String get openInMaps => 'Маршрут';

  @override
  String get historyMap => 'Карта';

  @override
  String get historyMapEmpty =>
      'Тук ще се появяват срещите, чието място е избрано чрез търсенето.';

  @override
  String get openEvent => 'Към срещата';

  @override
  String get welcomeFriendsTitle => 'Приятелите ви в SeeU';

  @override
  String welcomeFriendsMessage(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other:
          'Имате $n приятели в SeeU без картичка: свържете ги с контакти, за да ви напомня SeeU да се видите.',
      one: 'Имате 1 приятел в SeeU без картичка: свържете го с контакт, за да ви напомня SeeU да се видите.',
    );
    return '$_temp0';
  }

  @override
  String get quickHowOften => 'Колко често?';

  @override
  String get quickCategory => 'Категория';

  @override
  String get moreOptions => 'Още опции';

  @override
  String get associate => 'Свързване';

  @override
  String friendNowContact(String name) {
    return '$name вече е в контактите ви';
  }

  @override
  String get contactLinkHint =>
      'По желание. След свързване с профила в SeeU ще можете да споделяте срещи и снимки.';

  @override
  String get contactLinkSheetSub =>
      'Някой от приятелите ви в SeeU или търсене по @потребителско име: заявката за приятелство се изпраща при запазване.';

  @override
  String get orFindByUsername =>
      'Още не сте приятели? Търсете по @потребителско име';

  @override
  String get requestSentOnSave => 'заявката се изпраща при запазване';

  @override
  String get clearField => 'Изчистване';

  @override
  String get placeAtMine => 'У дома';

  @override
  String get placeVideo => 'Видеоразговор';

  @override
  String get placeTbd => 'Мястото се уточнява';

  @override
  String placeUseText(String text) {
    return 'Използване на „$text“';
  }

  @override
  String get placeUseTextSub => 'Както е, без адрес и карта';

  @override
  String get requestAlreadySentLinked =>
      'заявката вече е изпратена: ще бъде свързана с този контакт';

  @override
  String get requestReceivedAcceptOnSave =>
      'ви изпрати заявка: приема се при запазване';

  @override
  String get requestPendingShort => 'Изпратена заявка';

  @override
  String get requestReceivedShort => 'Получена заявка';

  @override
  String get seeuFriendShort => 'Приятел в SeeU';

  @override
  String get prevWeek => 'Предишна седмица';

  @override
  String get nextWeek => 'Следваща седмица';

  @override
  String get calendarMonth => 'Месец';

  @override
  String get calendarWeek => 'Седмица';

  @override
  String get nothingThatDay => 'Няма нищо планирано за този ден.';

  @override
  String nEventsHere(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n срещи тук',
      one: '1 среща тук',
    );
    return '$_temp0';
  }

  @override
  String get tabLink => 'Свързване';

  @override
  String get tabCreate => 'Създаване';

  @override
  String get noContactToLink =>
      'Няма свободен контакт за свързване: създайте нов.';

  @override
  String get searchContactToLink => 'Търсене сред контактите ми…';

  @override
  String get noSuggestionSearch =>
      'Няма предложения: потърсете контакта за свързване.';

  @override
  String get link => 'Свързване';

  @override
  String get fullForm => 'Формуляр';

  @override
  String get createContactShort => 'Създаване';

  @override
  String get friendsToAssociate => 'Приятели в SeeU за свързване';

  @override
  String get friendsToAssociateHelp =>
      'Свържете всеки с някой от контактите си или му създайте картичка: SeeU ще ви напомня да се видите, а вие ще споделяте срещи и снимки.';

  @override
  String get friendVsContactTitle => 'Контакт или приятел в SeeU?';

  @override
  String get helpContactTitle => 'Контакт';

  @override
  String get helpContactText =>
      'Лична картичка, само за вас: колко често искате да виждате човека, бележките ви, данните му. Не му трябва SeeU.';

  @override
  String get helpFriendTitle => 'Приятел в SeeU';

  @override
  String get helpFriendText =>
      'Човек, който има SeeU и с когото сте приятели (чрез @потребителско име): можете да го каните и да споделяте срещи, чатове и снимки. Разпознава се по иконата 🤝.';

  @override
  String get helpLinkTitle => 'Двете, свързани';

  @override
  String get helpLinkText =>
      'Свържете картичката на контакт с профила му в SeeU: запазвате напомнянията и бележките си, а общите ви срещи се споделят.';

  @override
  String contactFromFriendBanner(String name) {
    return 'Картичката е свързана с приятеля ви в SeeU $name: ще споделяте срещи и снимки и се използва профилната му снимка.';
  }

  @override
  String get manageContacts => 'Управление на контактите ми';

  @override
  String get quickBirthday => 'Рожден ден';

  @override
  String get optionalShort => 'По желание';

  @override
  String get toFixTitle => 'За уточняване';

  @override
  String get toFixHelp =>
      'Датата още не е избрана: отговорете за предложените часове, след това организаторът определя датата.';

  @override
  String answeredCount(int n, int nTotal) {
    return 'Отговорили: $n/$nTotal';
  }

  @override
  String get bestShort => 'Най-добър:';

  @override
  String yourTurnToAnswer(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: 'Ваш ред е да отговорите · $n часа',
      one: 'Ваш ред е да отговорите · 1 час',
    );
    return '$_temp0';
  }

  @override
  String availabilitySentShort(int nYes, int nMaybe) {
    return 'Отговорите са изпратени · $nYes да, $nMaybe може би';
  }

  @override
  String nSlots(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n предложени часа',
      one: '1 предложен час',
    );
    return '$_temp0';
  }

  @override
  String get proposedSlotsThatDay => 'Предложени часове за този ден';

  @override
  String get youProposed => 'Предложено от вас';

  @override
  String get notAnswered => 'Без отговор';

  @override
  String heldDayWarning(String title, String time) {
    return 'На този ден сте свободни за предложен час за „$title“ ($time), чиято дата още не е определена.';
  }

  @override
  String get legendFixed => 'определена дата';

  @override
  String get legendProposed => 'предложен час (датата предстои)';

  @override
  String get waitingForOrganizer =>
      'Изчаква се организаторът да определи датата';

  @override
  String get waitingForAnswers => 'Изчакват се отговорите';

  @override
  String get yourTurnToChoose => 'Ваш ред е да изберете датата';

  @override
  String get yourAnswerShort => 'Вашият отговор:';

  @override
  String dateConfirmedBy(String name) {
    return 'Датата ще потвърди $name';
  }

  @override
  String get dateYouSet => 'Вие определяте датата';

  @override
  String get proposedSlot => 'Предложен час';

  @override
  String get keyboardDone => 'OK';

  @override
  String get messageShort => 'Съобщение';

  @override
  String get addPeople => 'Добавяне на хора';

  @override
  String get addPeopleSub => 'От контактите ви';

  @override
  String get addPeopleHelp =>
      'Приятелите ви в SeeU получават покана. Другите се показват на участниците с означение „Не е в SeeU“.';

  @override
  String addNPeople(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: 'Добавяне на $n души',
      one: 'Добавяне на 1 човек',
    );
    return '$_temp0';
  }

  @override
  String peopleAdded(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: 'Добавени са $n души',
      one: 'Добавен е 1 човек',
    );
    return '$_temp0';
  }

  @override
  String get myNotes => 'Моите бележки';

  @override
  String get notesOnlyYou =>
      'Видими само за вас, дори ако срещата е споделена.';

  @override
  String get addNote => 'Добавяне на бележка';

  @override
  String get noReminder => 'Без редовно напомняне';

  @override
  String get noReminderShort => 'Без напомняне';

  @override
  String get freqNever => 'Без напомняне';

  @override
  String get noReminderHelp =>
      'Без напомняне: този контакт никога няма да се появи в „Поддържайте връзка“.';

  @override
  String get addAsFriend => 'Добавяне като приятел в SeeU';

  @override
  String get friendRequestSentShort => 'Изпратена заявка';

  @override
  String get inviteWithLink => 'Покана с връзка';

  @override
  String get inviteLinkShort => 'Връзка за покана';

  @override
  String get inviteWithLinkHelp =>
      'Създайте връзка, която да изпратите по WhatsApp, Messenger, SMS… на хора, които (още) не са ваши приятели в SeeU.';

  @override
  String get linkAnyoneTitle =>
      'Всеки, който има тази връзка, може да се присъедини към събитието';

  @override
  String get linkAnyoneBody =>
      'Дори да не сте приятели в SeeU. Изпращайте я само на хората, които искате да поканите: ако се разпространи, изключете я или създайте нова.';

  @override
  String get createLink => 'Създаване на връзка за покана';

  @override
  String get newLink => 'Нова връзка';

  @override
  String get newLinkHelp =>
      'Новата връзка заменя старата, която спира да работи. Вече записаните хора остават.';

  @override
  String get linkRenewed => 'Създадена е нова връзка: старата вече не работи';

  @override
  String get disableLink => 'Изключване';

  @override
  String get disableLinkTitle => 'Да се изключи ли връзката?';

  @override
  String get disableLinkMessage =>
      'С вашата връзка вече няма да може да се влиза в събитието. Вече записаните хора остават.';

  @override
  String get disableLinkMessageOrganizer =>
      'С никоя връзка към събитието (включително споделените от гостите) вече няма да може да се влиза. Вече записаните хора остават.';

  @override
  String get linkDisabled => 'Връзката е изключена';

  @override
  String shareInviteText(String title, String link) {
    return 'Каня те на „$title“ в SeeU: $link';
  }

  @override
  String get linkInvalidTitle => 'Невалидна връзка за покана';

  @override
  String invitedByLinkOf(String name) {
    return '$name ви кани с връзка';
  }

  @override
  String get imGoing => 'Идвам';

  @override
  String joinByLinkHint(String name) {
    return '$name ще бъде уведомен(а). Ще намерите събитието в календара си.';
  }

  @override
  String get yourOwnEvent => 'Това е вашето събитие.';

  @override
  String get removedFromEventInfo =>
      'Организаторът ви премахна от това събитие: с тази връзка вече не можете да се присъедините.';

  @override
  String get errLinkInvalid => 'Тази връзка за покана вече не работи.';

  @override
  String get errRemovedFromEvent =>
      'Организаторът ви премахна от това събитие.';

  @override
  String get joinedViaLink => 'Присъединяване чрез връзката';

  @override
  String joinedViaLinkOf(String name) {
    return 'Присъединяване чрез връзката на $name';
  }

  @override
  String get seeProfile => 'Към профила';

  @override
  String get removeFromEvent => 'Премахване от събитието';

  @override
  String removeFromEventTitle(String name) {
    return 'Да се премахне ли $name?';
  }

  @override
  String get removeFromEventMessage =>
      'Този човек вече няма да е част от събитието и няма да може да се върне чрез връзка. Вие ще можете да го поканите отново.';

  @override
  String removedFromEventToast(String name) {
    return '$name вече не е част от събитието';
  }

  @override
  String get withWhomPrivateHint =>
      'Още няма никого? След създаването ще можете да споделите връзка за покана.';

  @override
  String get guestsCanInviteOnHelp =>
      'Като канят приятелите си в SeeU или с връзка за покана.';

  @override
  String publicProfileOffInfo2(String username) {
    return 'Изключено: няма уеб страница и връзка. Хората могат да ви добавят от приложението SeeU, като потърсят @$username.';
  }

  @override
  String get friendCityHelp =>
      'Градът от профила в SeeU, ако е споделен с приятелите.';

  @override
  String get friendNoCity => 'Не е посочен град';

  @override
  String get friendNoCard => 'приятел в SeeU, без картичка';

  @override
  String get groupFriendsNoCard => 'Приятели в SeeU без картичка';

  @override
  String get copied => 'Копирано';

  @override
  String get withWhomEmptyPrivate =>
      'Засега няма кого да добавите: след като събитието е създадено, ще можете да каните с връзка.';

  @override
  String get withWhomEmptyFriends =>
      'Приятелите ви в SeeU ще го виждат и ще могат да се присъединят. Ще можете да каните и с връзка.';

  @override
  String get adSee => 'Вижте';

  @override
  String get adCatCafe => 'Кафене';

  @override
  String get adCatBar => 'Бар';

  @override
  String get adCatParty => 'Парти';

  @override
  String get adCatRestaurant => 'Ресторант';

  @override
  String get adCatActivity => 'Занимание';

  @override
  String get adCatCulture => 'Култура';

  @override
  String get adCatOther => 'Друго';

  @override
  String get partnersTitle => 'Партньорски места';

  @override
  String get partnersCityHint => 'Търсене на град';

  @override
  String get partnersAroundMe => 'Около мен';

  @override
  String partnersNoneIn(String city) {
    return 'Все още няма партньори в $city';
  }

  @override
  String get partnersNoneHere => 'Все още няма партньори наоколо';

  @override
  String get partnersTryCity => 'Потърсете друг град в горната част на екрана.';

  @override
  String get partnersNoLocation =>
      'Местоположението не е налично: потърсете град.';

  @override
  String get partnerCreateRdv => 'Създаване на среща тук';

  @override
  String get partnerPickPlace => 'Избор на това място';

  @override
  String get partnerDirections => 'Маршрут';

  @override
  String get partnerWebsite => 'Уебсайт';

  @override
  String get partnerCall => 'Обаждане';

  @override
  String get adPrivacyChoices => 'Избор за реклами';

  @override
  String get adPrivacyChoicesSub =>
      'Промяна на съгласието ви за персонализирани реклами';

  @override
  String get houseAdTitle => 'Вашето място тук?';

  @override
  String get houseAdBody =>
      'Кафене, бар, парти… Покажете мястото си на потребителите на SeeU наблизо.';

  @override
  String get houseAdShort => 'Станете партньор на SeeU';

  @override
  String autoTitleWith(String names) {
    return 'Среща с $names';
  }

  @override
  String autoTitleWithMore(String names, int n) {
    return 'Среща с $names и още $n';
  }

  @override
  String autoTitleAt(String place) {
    return 'Среща в $place';
  }

  @override
  String get autoTitleAtMine => 'Среща у дома';

  @override
  String get autoTitleDefault => 'Среща';

  @override
  String get formCheckBelow =>
      'Дата, заглавие, място: проверете подробностите и потвърдете.';

  @override
  String get publicProfileTitle => 'Публичен профил и споделяне';

  @override
  String get publicProfileRowSub =>
      'Вашата връзка, какво виждат другите, публичните ви събития';

  @override
  String get myProfileLink => 'Връзка към профила ви';

  @override
  String get myProfileLinkHelp =>
      'Споделете я в Instagram, WhatsApp, Messenger… Отваря профила ви в SeeU или предлага инсталиране на приложението.';

  @override
  String get copyLink => 'Копиране на връзката';

  @override
  String get copy => 'Копиране';

  @override
  String copyMyUsername(String username) {
    return 'Копиране на @$username';
  }

  @override
  String get linkCopied => 'Връзката е копирана';

  @override
  String get showQrCode => 'QR код';

  @override
  String get qrCodeTitle => 'Вашият QR код за SeeU';

  @override
  String get qrCodeHelp =>
      'Дайте го за сканиране: профилът ви се отваря, готов да ви добавят за приятел.';

  @override
  String shareProfileText(String username, String link) {
    return 'Намерете ме в SeeU: @$username\n$link';
  }

  @override
  String get shareMyProfile => 'Споделяне на профила ми';

  @override
  String get publicProfileToggle => 'Публичен профил';

  @override
  String get publicProfileToggleSub =>
      'Уеб страница, видима за всеки, който има връзката, само с информацията, избрана по-долу.';

  @override
  String get publicProfileOffInfo =>
      'Изключено: връзката ви още отваря SeeU, но няма публична страница.';

  @override
  String get publicFieldsTitle => 'Видима информация';

  @override
  String get publicFieldAvatar => 'Профилна снимка';

  @override
  String get publicFieldName => 'Показвано име';

  @override
  String get publicFieldCity => 'Град';

  @override
  String get publicFieldBio => 'За мен';

  @override
  String get publicFieldsHelp =>
      'Вашето @потребителско име винаги е видимо: то е адресът на страницата. Имейлът и контактите ви никога не се показват.';

  @override
  String get publicEventsTitle => 'Показвани събития';

  @override
  String get publicEventsNone => 'Никои';

  @override
  String get publicEventsSelected => 'Избрани';

  @override
  String get publicEventsAll => 'Всички';

  @override
  String get publicEventsHelp =>
      'Само публични събития (които организирате или в които участвате). Личните събития и тези с приятели никога не се показват.';

  @override
  String get publicEventsPick => 'Събития за показване';

  @override
  String get noPublicEventsYet =>
      'Няма предстоящи публични събития, които организирате или в които участвате.';

  @override
  String get inAppVisibilityTitle => 'В приложението';

  @override
  String get inAppVisibilityHelp =>
      'Потребителите на SeeU винаги виждат името, @потребителското име и снимката ви (както в търсенето). Приятелите ви виждат и текста „За мен“ и събитията ви „С приятели“.';

  @override
  String get friendsSeeCity => 'Приятелите ми виждат града ми';

  @override
  String get friendsSeeCitySub =>
      'За да ви предлагаме един на друг, когато сте в града на другия.';

  @override
  String get previewMyProfile => 'Преглед на профила ми';

  @override
  String get cityLabel => 'Град';

  @override
  String get cityHint => 'Търсене на град';

  @override
  String get cityHelp =>
      'Служи, за да ви предлагаме кого да видите, когато пътувате.';

  @override
  String get bioLabel => 'За мен';

  @override
  String get bioHint => 'Няколко думи за вас';

  @override
  String get contactCityLabel => 'Град';

  @override
  String get contactCityHelp =>
      'Къде живее този човек: SeeU ще ви напомни, когато пътувате натам.';

  @override
  String livesIn(String city) {
    return 'Живее в $city';
  }

  @override
  String get userProfileTitle => 'Профил';

  @override
  String get profileNotFound => 'Профилът не е намерен';

  @override
  String get profileNotFoundMessage =>
      'Този профил не съществува или вече не е достъпен.';

  @override
  String get requestSentButton => 'Изпратена заявка';

  @override
  String get acceptRequest => 'Приемане на заявката';

  @override
  String get alreadyFriends => 'Приятели сте в SeeU';

  @override
  String get addToMyContacts => 'Добавяне в контактите ми';

  @override
  String get seeContactCard => 'Към картичката на контакта';

  @override
  String mutualFriends(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n общи приятели',
      one: '1 общ приятел',
    );
    return '$_temp0';
  }

  @override
  String get theirEvents => 'Предстоящи събития';

  @override
  String get noVisibleEvents => 'Все още няма видими събития.';

  @override
  String get thisIsYou => 'Това е профилът ви, както го виждат приятелите ви.';

  @override
  String get editMyProfile => 'Редактиране';

  @override
  String get seeSeeuProfile => 'Към профила в SeeU';

  @override
  String get roleOrganizer => 'Организира';

  @override
  String get roleGoing => 'Участва';

  @override
  String get report => 'Докладване';

  @override
  String reportPerson(String name) {
    return 'Докладване на $name';
  }

  @override
  String get reportEvent => 'Докладване на събитието';

  @override
  String get reportMessage => 'Докладване на това съобщение';

  @override
  String get reportPhoto => 'Докладване на тази снимка';

  @override
  String get reportSub =>
      'Сигналът ви остава анонимен: човекът няма да разбере, че е от вас.';

  @override
  String get reportReason => 'Причина';

  @override
  String get reasonSpam => 'Спам или реклама';

  @override
  String get reasonHarassment => 'Тормоз или заплахи';

  @override
  String get reasonInappropriate => 'Неподходящо съдържание';

  @override
  String get reasonFakeProfile => 'Фалшив профил';

  @override
  String get reasonOther => 'Друго';

  @override
  String get reportComment => 'Коментар (по желание)';

  @override
  String get reportCommentHint => 'Какво се случи, с няколко думи';

  @override
  String get reportAlsoBlock => 'Блокиране и на този човек';

  @override
  String get sendReport => 'Изпращане на сигнала';

  @override
  String get reportSent => 'Благодарим, екипът ни ще разгледа сигнала.';

  @override
  String get bannedTitle => 'Профилът е спрян';

  @override
  String get bannedMessage =>
      'Този профил в SeeU е спрян заради нарушаване на правилата за ползване. Вече не може да се използва.';

  @override
  String get bannedHelp =>
      'Ако смятате, че това е грешка, свържете се с поддръжката на SeeU.';

  @override
  String get errAccountBanned => 'Този профил е спрян.';

  @override
  String get errForbiddenField => 'Това поле не може да се променя.';

  @override
  String get errTooManyReports =>
      'Твърде много сигнали днес. Опитайте отново утре.';

  @override
  String get errReportTarget =>
      'Това съдържание вече не съществува или не е видимо.';

  @override
  String get errReportSelf => 'Не можете да докладвате себе си.';

  @override
  String pendingProfileBanner(String username) {
    return 'Създайте профил (или влезте), за да намерите @$username в SeeU.';
  }

  @override
  String get pendingEventBanner =>
      'Създайте профил (или влезте), за да видите това събитие.';

  @override
  String get travelCardTitle => 'Можете да се видите на място';

  @override
  String get travelCardSub => 'Живеят близо до това място, далеч от вас.';

  @override
  String travelRow(String city, String km) {
    return '$city · $km км';
  }

  @override
  String travelFormHint(String name, String city) {
    return '$name живее в $city: можете да се видите по време на престоя ви.';
  }

  @override
  String travelFormHintMany(String name, int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: 'още $n души',
      one: 'още 1 човек',
    );
    return '$name и $_temp0 живеят наблизо: повод да се видите по време на престоя ви.';
  }

  @override
  String get travelSetCity =>
      'Добавете града си (Настройки → Профил), за да знаете кого можете да видите, когато пътувате.';

  @override
  String get notifyTravel => 'Предложения при пътуване';

  @override
  String get notifyTravelSub =>
      'Няколко дни преди събитие далеч от дома: кой живее на място.';

  @override
  String get kindTravelNearby => 'Предложение при пътуване';

  @override
  String get showOnProfile => 'Показване в публичния ми профил';

  @override
  String get showOnProfileSub =>
      'Видимо на публичната ви страница (показвани събития: „Избрани“).';

  @override
  String get showOnProfileSubOff =>
      'Публичният ви профил засега не показва събития: Настройки → Публичен профил и споделяне.';

  @override
  String get showOnProfileSubAll =>
      'Всичките ви публични събития вече се показват в публичния ви профил.';

  @override
  String get shareEvent => 'Споделяне на събитието';

  @override
  String shareEventText(String title, String link) {
    return '$title в SeeU\n$link';
  }

  @override
  String get shareEventFriendsHint =>
      'Връзката се отваря за приятелите ви в SeeU (събитие „С приятели“).';

  @override
  String get tutoSkip => 'Пропускане';

  @override
  String get tutoSkipAll => 'Изключване на обученията';

  @override
  String get tutoNext => 'Напред';

  @override
  String get tutoGotIt => 'Разбрах';

  @override
  String get tutoLater => 'По-късно';

  @override
  String get helpThisPage => 'Помощ за тази страница';

  @override
  String get helpNothingHere => 'Тук няма нищо особено за обяснение.';

  @override
  String get welcome1Title => 'Поддържайте връзка с важните за вас хора';

  @override
  String get welcome1Body =>
      'За всеки близък изберете колко често да се виждате: всяка седмица, всеки месец, два пъти годишно… Списъкът ви остава личен.';

  @override
  String get welcome2Title => 'SeeU ви дава знак';

  @override
  String get welcome2Body =>
      'Когато му дойде времето, човекът се появява в началото. Планирайте среща или отбележете „Видяхме се“: броячът започва отначало. Не е моментът? Отложете, без угризения.';

  @override
  String get welcome3Title => 'Видете се наистина';

  @override
  String get welcome3Body =>
      'Поканете приятелите си в SeeU или когото и да е с връзка. Предложете няколко часа, всеки гласува, а после си пишете и споделяйте снимки.';

  @override
  String get welcome3Start =>
      'За начало добавете хората, които искате да видите:';

  @override
  String get welcomeEventSample => 'Вечеря у Мария';

  @override
  String get welcomeDueToday => 'За среща';

  @override
  String get welcomeImport => 'Импортиране на контактите ми';

  @override
  String get welcomeAddByHand => 'Ръчно добавяне на човек';

  @override
  String get tutoInvitedTitle => 'Добре дошли в SeeU 👋';

  @override
  String get tutoInvitedBody =>
      'Срещата е в календара ви. SeeU ви помага и да виждате близките си редовно: дава ви знак, когато му дойде времето.';

  @override
  String get tutoJoinWelcome =>
      'Добре дошли в SeeU 👋 Отговорете на поканата по-долу: това е всичко, което е нужно за начало.';

  @override
  String get tutoReplay => 'Преглед на обучението отново';

  @override
  String get tutoReplaySub =>
      'Въвеждащите екрани, после помощните балончета на екраните.';

  @override
  String get tipHelp =>
      'Имате въпрос? „?“ обяснява всяка страница по всяко време.';

  @override
  String get tipHomeSections =>
      'Тук е календарът ви; в „С приятели“ са срещите, отворени от приятелите ви.';

  @override
  String get tipHomeAddFirst =>
      'Започнете оттук: добавете човек, когото бихте искали да видите.';

  @override
  String get tipHomeBirthday =>
      'Някой има рожден ден днес: изпратете поздрав или предложете да се видите.';

  @override
  String get tipHomeToConfirm =>
      'Тази среща мина: потвърдете, че се е състояла, и броячът започва отначало.';

  @override
  String get tipHomeDue =>
      'Време е да видите този човек: планирайте, отбележете „Видяхме се“ или отложете.';

  @override
  String get tipHomeAgenda =>
      'Следващите ви срещи по седмици или месеци; докоснете ден, за да филтрирате.';

  @override
  String get tipHomeFab => 'Създайте среща, дори засега без гости.';

  @override
  String get tipHomeFeed =>
      'Срещите, които приятелите ви отварят за своите приятели: присъединете се към тези, които ви допадат.';

  @override
  String get tipContactsFriend =>
      'Приятел в SeeU има приложението: каните го на срещите си и споделяте чатове и снимки.';

  @override
  String get tipContactsCreate =>
      'Контактът е лична картичка, само за вас, за да не забравяте да се видите: не е нужно човекът да има приложението.';

  @override
  String get tipContactsImport =>
      'Импортирайте хора от указателя на телефона си.';

  @override
  String get tipContactsUnlinked =>
      'Тези приятели в SeeU още нямат картичка: създайте я, за да ви напомня SeeU да се видите.';

  @override
  String get tipContactsRequest =>
      'Заявка за приятелство: приемете я, за да споделяте срещи и снимки.';

  @override
  String get tipContactsSort =>
      'Подредете по срок, за да видите с кого да се срещнете първо.';

  @override
  String get tipContactFollowUp =>
      'Последно виждане и следващо напомняне; докоснете честотата, за да я промените.';

  @override
  String get tipContactActions =>
      'Планирайте среща или отбележете, че сте се видели: броячът започва отначало.';

  @override
  String get tipContactSeeSoon =>
      '„За скорошна среща“ поставя човека най-горе в началото до следващото ви виждане.';

  @override
  String get tipContactFriend =>
      'Това е и приятел в SeeU: общите ви срещи и снимки се споделят.';

  @override
  String get tipContactFormLastSeen =>
      'Последното ви виждане: първото напомняне се изчислява от него.';

  @override
  String get tipContactFormFrequency =>
      'Колко често да се виждате? SeeU ще ви даде знак, когато му дойде времето.';

  @override
  String get tipImportPick =>
      'Отметнете само хората, които искате да виждате, а не целия указател.';

  @override
  String get tipImportFrequency =>
      'Изберете честота; тя се прилага и за следващите хора.';

  @override
  String get tipFormVisibility =>
      'Лично: само поканените. С приятели: всичките ви приятели в SeeU го виждат и могат да се присъединят.';

  @override
  String get tipFormWithWhom =>
      'Приятелите ви в SeeU получават поканата в приложението; другите ще поканите с връзка.';

  @override
  String get tipFormDateMode =>
      'Една точна дата или няколко часа: всеки гласува, после вие избирате най-добрия.';

  @override
  String get tipFormSlots =>
      'Предложете до 10 часа, после изберете най-удобния.';

  @override
  String get tipFormGuests =>
      'Ако е включено, гостите ви могат да канят други хора, директно или с връзка.';

  @override
  String get tipFormNotes =>
      'Бележките ви остават лични, дори при споделена среща.';

  @override
  String get tipEventEdit =>
      'Променете датата, мястото или настройките на срещата.';

  @override
  String get tipEventMenu =>
      'Връзката за покана, известията за тази среща и докладването са тук.';

  @override
  String get tipEventRsvp =>
      'Вашият отговор: променяйте го, когато поискате, организаторът се уведомява.';

  @override
  String get tipEventDidItHappen =>
      'Срещата мина: посочете дали се е състояла.';

  @override
  String get tipEventPollGuest =>
      'Отговорете с да, може би или не за всеки час и потвърдете.';

  @override
  String get tipEventPollOrganizer =>
      'Следете отговорите, после изберете удобния час.';

  @override
  String get tipEventChat => 'Пишете си тук с всички участници.';

  @override
  String get tipEventPeople =>
      'Добавете хора или създайте връзка, която всеки може да използва.';

  @override
  String get tipEventViaLink =>
      'Присъединяване чрез връзка: докоснете реда, за да премахнете този човек при нужда.';

  @override
  String get tipEventPhotos => 'Споделете тук снимките си от срещата с всички.';

  @override
  String get tipEventNotes => 'Бележките ви за тази среща, видими само за вас.';

  @override
  String get tipHistoryViews =>
      'Миналите ви срещи като списък, календар или на карта.';

  @override
  String get tipHistoryFilter =>
      'Филтрирайте състоялите се или отменените срещи.';

  @override
  String get tipDayReview =>
      'Срещите и снимките от този ден; докоснете някоя, за да я отворите.';

  @override
  String get tipProfileAddFriend =>
      'Добавете като приятел в SeeU, за да споделяте срещи и снимки.';

  @override
  String get tipSettingsShare =>
      'Изпратете профила си (или своето @потребителско име) на близките си, за да ви добавят в SeeU.';

  @override
  String get tipSettingsPublic =>
      'Изберете дали профилът ви да има страница, видима чрез връзка.';

  @override
  String get tipSettingsNotifications =>
      'Изберете кога и как SeeU да ви дава знак.';

  @override
  String get tipSettingsReplay =>
      'Прегледайте тук отново въвеждащите екрани и помощните балончета.';

  @override
  String get tipPublicToggle =>
      'Ако е включено, всеки, който има връзката ви, вижда тази страница и може да ви добави.';

  @override
  String get legalInfo => 'Правна информация';

  @override
  String get privacyPolicy => 'Политика за поверителност';

  @override
  String get termsOfUse => 'Условия за ползване';

  @override
  String get legalNotice => 'Правни сведения';

  @override
  String get signupLegal =>
      'Със създаването на профил приемате условията за ползване и политиката за поверителност.';

  @override
  String get captchaTitle => 'Бърза проверка';

  @override
  String get captchaText => 'Да се уверим, че не сте робот.';

  @override
  String get errCaptcha =>
      'Проверката не успя. Проверете връзката си и опитайте отново.';
}
