// Notification texts, rendered in the recipient's language and time zone.
// The database only stores a `kind` and `params`; adding a language = adding a
// block below (plus the app strings). Unknown languages fall back to French.

export interface Rendered {
  title: string;
  body: string;
}

type Params = Record<string, unknown>;
export type Lang = "fr" | "en" | "nl" | "bg";

const LOCALES: Record<Lang, string> = { fr: "fr-FR", en: "en-GB", nl: "nl-BE", bg: "bg-BG" };

/** Profile locale → a language we have (French otherwise). */
export const langOf = (locale: string | null): Lang => (locale && Object.hasOwn(LOCALES, locale) ? (locale as Lang) : "fr");

interface Ctx {
  p: Params;
  tz: string;
  lang: Lang;
}

const str = (v: unknown): string | null => (typeof v === "string" && v.trim() ? v.trim() : null);
const list = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string" && !!x) : []);

function when(at: unknown, ctx: Ctx, withTime = true): string {
  if (typeof at !== "string") return "";
  const d = new Date(at);
  const opts: Intl.DateTimeFormatOptions = withTime
    ? { weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit", timeZone: ctx.tz }
    : { weekday: "long", day: "numeric", month: "long", timeZone: ctx.tz };
  try {
    return new Intl.DateTimeFormat(LOCALES[ctx.lang], opts).format(d);
  } catch {
    return new Intl.DateTimeFormat(LOCALES[ctx.lang], { ...opts, timeZone: "Europe/Paris" }).format(d);
  }
}

function time(at: unknown, ctx: Ctx): string {
  if (typeof at !== "string") return "";
  const opts: Intl.DateTimeFormatOptions = { hour: "numeric", minute: "2-digit", timeZone: ctx.tz };
  try {
    return new Intl.DateTimeFormat(LOCALES[ctx.lang], opts).format(new Date(at));
  } catch {
    return new Intl.DateTimeFormat("fr-FR", { ...opts, timeZone: "Europe/Paris" }).format(new Date(at));
  }
}

const AND: Record<Lang, string> = { fr: "et", en: "and", nl: "en", bg: "и" };

/** "1 autre", "2 autres"… after "et". */
function others(n: number, lang: Lang): string {
  switch (lang) {
    case "fr": return `${n} autre${n > 1 ? "s" : ""}`;
    case "en": return `${n} other${n > 1 ? "s" : ""}`;
    case "nl": return `${n} ander${n > 1 ? "en" : "e"}`;
    case "bg": return `още ${n}`;
  }
}

function names(v: string[], lang: Lang, max = 3): string {
  const and = AND[lang];
  if (v.length <= 1) return v[0] ?? "";
  if (v.length <= max) return `${v.slice(0, -1).join(", ")} ${and} ${v[v.length - 1]}`;
  return `${v.slice(0, max).join(", ")} ${and} ${others(v.length - max, lang)}`;
}

const DATE_TO_CHOOSE: Record<Lang, string> = {
  fr: "date à choisir",
  en: "date to be chosen",
  nl: "datum te kiezen",
  bg: "датата предстои",
};

/** "Titre — vendredi 4 décembre à 20:00 · Lieu" */
function eventLine(ctx: Ctx, opts: { place?: boolean } = {}): string {
  const { p, lang } = ctx;
  const title = str(p.title);
  const at = p.slots ? DATE_TO_CHOOSE[lang] : when(p.at, ctx);
  const place = opts.place === false ? null : str(p.location);
  return [title ? `${title} — ${at}` : at, place].filter(Boolean).join(" · ");
}

const fr: Record<string, (c: Ctx) => Rendered> = {
  test: () => ({ title: "Notification de test ✅", body: "Les rappels SeeU fonctionnent sur cet appareil." }),
  friend_request: ({ p }) => ({
    title: `${p.name}${str(p.username) ? ` (@${p.username})` : ""} vous a ajouté sur SeeU`,
    body: "Acceptez sa demande pour partager vos rendez-vous et vos photos.",
  }),
  friend_accept: ({ p }) => ({ title: `${p.name} a accepté votre demande`, body: "Vous pouvez maintenant lui proposer des rendez-vous." }),
  wave: ({ p }) => ({
    title: `👋 ${p.name} aimerait vous voir`,
    body: p.has_contact
      ? "Proposez un rendez-vous : ce contact est en tête de votre liste « À voir bientôt »."
      : "Proposez un rendez-vous dans SeeU.",
  }),
  rdv_invite: (c) => ({
    title: c.p.past
      ? `${c.p.name} partage une rencontre avec vous`
      : c.p.slots ? `${c.p.name} cherche une date avec vous` : `${c.p.name} vous propose un rendez-vous`,
    body: `${eventLine(c)}. ${c.p.slots ? "Indiquez vos disponibilités dans SeeU." : "Acceptez ou refusez dans SeeU."}`,
  }),
  rdv_response: (c) => ({
    title: c.p.answer === "accepted" ? `${c.p.name} a accepté votre rendez-vous ✅` : `${c.p.name} a décliné votre rendez-vous`,
    body: eventLine(c, { place: false }),
  }),
  rdv_change: (c) => {
    const n = c.p.name;
    switch (c.p.change) {
      case "done": return { title: `${n} a confirmé votre rencontre ✅`, body: `${eventLine(c, { place: false })}. Votre période est remise à zéro.` };
      case "cancelled": return { title: `${n} a annulé le rendez-vous`, body: eventLine(c, { place: false }) };
      case "replanned": return { title: `${n} a replanifié le rendez-vous`, body: eventLine(c) };
      case "date_chosen": return { title: `📅 Date choisie par ${n}`, body: eventLine(c) };
      default: return { title: `${n} a déplacé le rendez-vous`, body: `Nouvelle date : ${eventLine(c)}` };
    }
  },
  rdv_reminder: (c) => {
    const m = Number(c.p.minutes ?? 30);
    const w = m <= 1 ? "maintenant" : m < 90 ? `dans ${Math.round(m)} min` : `à ${time(c.p.at, c)}`;
    const who = list(c.p.names);
    return {
      title: who.length ? `Rendez-vous avec ${names(who, "fr")} ${w}` : `Rendez-vous ${w}`,
      body: [str(c.p.title), when(c.p.at, c), str(c.p.location) ? `📍 ${c.p.location}` : null].filter(Boolean).join(" · "),
    };
  },
  rdv_check: ({ p }) => {
    const title = str(p.title) ?? "Votre rendez-vous";
    return p.again
      ? { title: `${title} : toujours prévu ?`, body: "Confirmez qu'il a lieu ou annulez-le. Sans réponse, il sera marqué comme passé demain." }
      : { title: `${title} a-t-il lieu ?`, body: "C'est l'heure ! Marquez-le comme passé, ou annulez-le s'il n'a pas lieu." };
  },
  rdv_auto_done: ({ p }) => ({
    title: `${str(p.title) ?? "Votre rendez-vous"} marqué comme passé`,
    body: "Sans réponse de votre part, il a été considéré comme ayant eu lieu. Vous pouvez le modifier dans l'historique.",
  }),
  rdv_followup: (c) => {
    const who = list(c.p.names);
    return {
      title: who.length ? `Votre rendez-vous avec ${names(who, "fr")} a-t-il eu lieu ?` : "Votre rendez-vous a-t-il eu lieu ?",
      body: "Confirmez-le pour mettre à jour la date de dernière rencontre, ou marquez-le comme annulé.",
    };
  },
  due_digest: ({ p }) => {
    const items = (Array.isArray(p.items) ? p.items : []) as { name: string; days: number }[];
    const count = Number(p.count ?? items.length);
    const parts = items.map((i) => `${i.name} (${i.days < 0 ? `en retard de ${-i.days} j` : i.days === 0 ? "aujourd'hui" : `dans ${i.days} j`})`);
    let body = parts.join(", ");
    if (count > items.length) body += ` et ${count - items.length} autre${count - items.length > 1 ? "s" : ""}`;
    const overdue = Number(p.overdue_total ?? 0);
    if (overdue > count) body += ` · ${overdue} en retard au total`;
    return { title: count === 1 ? `${items[0]?.name ?? "Un contact"} est à recontacter` : `${count} contacts à recontacter`, body };
  },
  birthday: ({ p }) => {
    const v = list(p.names);
    return v.length === 1
      ? { title: `🎂 C'est l'anniversaire de ${v[0]} !`, body: "Un petit message lui fera plaisir." }
      : { title: `🎂 ${v.length} anniversaires aujourd'hui`, body: names(v, "fr", 4) };
  },
  event_new: (c) => ({
    title: `${c.p.name} organise ${str(c.p.title) ?? "un événement"}`,
    body: `${eventLine(c)}. ${c.p.slots ? "Indiquez vos disponibilités" : "Rejoignez-le"} dans SeeU.`,
  }),
  event_join: (c) => c.p.via_link
    ? {
      title: `${c.p.name} a rejoint ${str(c.p.title) ?? "votre événement"}${c.p.rsvp === "pending" ? " (à confirmer)" : ""} 🔗`,
      body: [str(c.p.shared_by) ? `Via le lien de ${c.p.shared_by}` : "Via le lien d'invitation", eventLine(c, { place: false })].filter(Boolean).join(" · "),
    }
    : { title: `${c.p.name} vient à ${str(c.p.title) ?? "votre événement"} 🎉`, body: eventLine(c, { place: false }) },
  event_message: (c) => ({ title: `${c.p.name} · ${str(c.p.title) ?? "Discussion"}`, body: String(c.p.text ?? "") }),
  event_announcement: (c) => ({ title: `📣 ${str(c.p.title) ?? c.p.name}`, body: String(c.p.text ?? "") }),
  travel_nearby: (c) => {
    const who = list(c.p.names);
    const count = typeof c.p.count === "number" ? c.p.count : who.length;
    const city = str(c.p.city);
    const others = count - Math.min(who.length, 1);
    const head = others > 0 ? `${who[0]} et ${others} autre${others > 1 ? "s" : ""}` : who[0] ?? "Quelqu'un";
    return {
      title: `📍 ${head} ${count > 1 ? "habitent" : "habite"} ${city ? `à ${city}` : "sur place"}`,
      body: `${eventLine(c)}. L'occasion de se voir pendant votre séjour ?`,
    };
  },
};

const en: Record<string, (c: Ctx) => Rendered> = {
  test: () => ({ title: "Test notification ✅", body: "SeeU reminders work on this device." }),
  friend_request: ({ p }) => ({
    title: `${p.name}${str(p.username) ? ` (@${p.username})` : ""} added you on SeeU`,
    body: "Accept their request to share events and photos.",
  }),
  friend_accept: ({ p }) => ({ title: `${p.name} accepted your request`, body: "You can now invite them to events." }),
  wave: ({ p }) => ({
    title: `👋 ${p.name} would like to see you`,
    body: p.has_contact ? "Suggest an event: they're at the top of your “See soon” list." : "Suggest an event in SeeU.",
  }),
  rdv_invite: (c) => ({
    title: c.p.past
      ? `${c.p.name} shared a meetup with you`
      : c.p.slots ? `${c.p.name} is looking for a date with you` : `${c.p.name} invited you to an event`,
    body: `${eventLine(c)}. ${c.p.slots ? "Share your availability in SeeU." : "Accept or decline in SeeU."}`,
  }),
  rdv_response: (c) => ({
    title: c.p.answer === "accepted" ? `${c.p.name} accepted your event ✅` : `${c.p.name} declined your event`,
    body: eventLine(c, { place: false }),
  }),
  rdv_change: (c) => {
    const n = c.p.name;
    switch (c.p.change) {
      case "done": return { title: `${n} confirmed your meetup ✅`, body: `${eventLine(c, { place: false })}. Your period starts over.` };
      case "cancelled": return { title: `${n} cancelled the event`, body: eventLine(c, { place: false }) };
      case "replanned": return { title: `${n} rescheduled the event`, body: eventLine(c) };
      case "date_chosen": return { title: `📅 ${n} picked the date`, body: eventLine(c) };
      default: return { title: `${n} moved the event`, body: `New date: ${eventLine(c)}` };
    }
  },
  rdv_reminder: (c) => {
    const m = Number(c.p.minutes ?? 30);
    const w = m <= 1 ? "now" : m < 90 ? `in ${Math.round(m)} min` : `at ${time(c.p.at, c)}`;
    const who = list(c.p.names);
    return {
      title: who.length ? `Event with ${names(who, "en")} ${w}` : `Event ${w}`,
      body: [str(c.p.title), when(c.p.at, c), str(c.p.location) ? `📍 ${c.p.location}` : null].filter(Boolean).join(" · "),
    };
  },
  rdv_check: ({ p }) => {
    const title = str(p.title) ?? "Your event";
    return p.again
      ? { title: `${title}: still on?`, body: "Confirm it's happening or cancel it. Without an answer, it'll be marked as happened tomorrow." }
      : { title: `Is ${title} happening?`, body: "It's time! Mark it as happened, or cancel it if it's not taking place." };
  },
  rdv_auto_done: ({ p }) => ({
    title: `${str(p.title) ?? "Your event"} marked as happened`,
    body: "Without an answer from you, it was considered as having happened. You can change it in the history.",
  }),
  rdv_followup: (c) => {
    const who = list(c.p.names);
    return {
      title: who.length ? `Did your event with ${names(who, "en")} happen?` : "Did your event happen?",
      body: "Confirm it to update the last meetup date, or mark it as cancelled.",
    };
  },
  due_digest: ({ p }) => {
    const items = (Array.isArray(p.items) ? p.items : []) as { name: string; days: number }[];
    const count = Number(p.count ?? items.length);
    const parts = items.map((i) => `${i.name} (${i.days < 0 ? `${-i.days}d overdue` : i.days === 0 ? "today" : `in ${i.days}d`})`);
    let body = parts.join(", ");
    if (count > items.length) body += ` and ${count - items.length} more`;
    const overdue = Number(p.overdue_total ?? 0);
    if (overdue > count) body += ` · ${overdue} overdue in total`;
    return { title: count === 1 ? `Time to catch up with ${items[0]?.name ?? "a contact"}` : `${count} contacts to catch up with`, body };
  },
  birthday: ({ p }) => {
    const v = list(p.names);
    return v.length === 1
      ? { title: `🎂 It's ${v[0]}'s birthday!`, body: "A little message will make their day." }
      : { title: `🎂 ${v.length} birthdays today`, body: names(v, "en", 4) };
  },
  event_new: (c) => ({
    title: `${c.p.name} is organizing ${str(c.p.title) ?? "an event"}`,
    body: `${eventLine(c)}. ${c.p.slots ? "Share your availability" : "Join"} in SeeU.`,
  }),
  event_join: (c) => c.p.via_link
    ? {
      title: `${c.p.name} joined ${str(c.p.title) ?? "your event"}${c.p.rsvp === "pending" ? " (maybe)" : ""} 🔗`,
      body: [str(c.p.shared_by) ? `Through ${c.p.shared_by}'s link` : "Through the invitation link", eventLine(c, { place: false })].filter(Boolean).join(" · "),
    }
    : { title: `${c.p.name} is coming to ${str(c.p.title) ?? "your event"} 🎉`, body: eventLine(c, { place: false }) },
  event_message: (c) => ({ title: `${c.p.name} · ${str(c.p.title) ?? "Chat"}`, body: String(c.p.text ?? "") }),
  event_announcement: (c) => ({ title: `📣 ${str(c.p.title) ?? c.p.name}`, body: String(c.p.text ?? "") }),
  travel_nearby: (c) => {
    const who = list(c.p.names);
    const count = typeof c.p.count === "number" ? c.p.count : who.length;
    const city = str(c.p.city);
    const others = count - Math.min(who.length, 1);
    const head = others > 0 ? `${who[0]} and ${others} other${others > 1 ? "s" : ""}` : who[0] ?? "Someone";
    return {
      title: `📍 ${head} ${count > 1 ? "live" : "lives"} ${city ? `in ${city}` : "there"}`,
      body: `${eventLine(c)}. A chance to meet during your stay?`,
    };
  },
};

const nl: Record<string, (c: Ctx) => Rendered> = {
  test: () => ({ title: "Testmelding ✅", body: "De herinneringen van SeeU werken op dit toestel." }),
  friend_request: ({ p }) => ({
    title: `${p.name}${str(p.username) ? ` (@${p.username})` : ""} heeft je toegevoegd op SeeU`,
    body: "Aanvaard het verzoek om afspraken en foto's te delen.",
  }),
  friend_accept: ({ p }) => ({ title: `${p.name} heeft je verzoek aanvaard`, body: "Je kunt nu afspraken voorstellen." }),
  wave: ({ p }) => ({
    title: `👋 ${p.name} zou je graag zien`,
    body: p.has_contact
      ? "Stel een afspraak voor: dit contact staat bovenaan je lijst ‘Binnenkort te zien’."
      : "Stel een afspraak voor in SeeU.",
  }),
  rdv_invite: (c) => ({
    title: c.p.past
      ? `${c.p.name} deelt een ontmoeting met je`
      : c.p.slots ? `${c.p.name} zoekt een datum met je` : `${c.p.name} stelt je een afspraak voor`,
    body: `${eventLine(c)}. ${c.p.slots ? "Geef in SeeU aan wanneer je kunt." : "Aanvaard of weiger in SeeU."}`,
  }),
  rdv_response: (c) => ({
    title: c.p.answer === "accepted" ? `${c.p.name} heeft je afspraak aanvaard ✅` : `${c.p.name} heeft je afspraak geweigerd`,
    body: eventLine(c, { place: false }),
  }),
  rdv_change: (c) => {
    const n = c.p.name;
    switch (c.p.change) {
      case "done": return { title: `${n} heeft jullie ontmoeting bevestigd ✅`, body: `${eventLine(c, { place: false })}. Je periode begint opnieuw.` };
      case "cancelled": return { title: `${n} heeft de afspraak geannuleerd`, body: eventLine(c, { place: false }) };
      case "replanned": return { title: `${n} heeft de afspraak opnieuw gepland`, body: eventLine(c) };
      case "date_chosen": return { title: `📅 ${n} heeft de datum gekozen`, body: eventLine(c) };
      default: return { title: `${n} heeft de afspraak verplaatst`, body: `Nieuwe datum: ${eventLine(c)}` };
    }
  },
  rdv_reminder: (c) => {
    const m = Number(c.p.minutes ?? 30);
    const w = m <= 1 ? "nu" : m < 90 ? `over ${Math.round(m)} min` : `om ${time(c.p.at, c)}`;
    const who = list(c.p.names);
    return {
      title: who.length ? `Afspraak met ${names(who, "nl")} ${w}` : `Afspraak ${w}`,
      body: [str(c.p.title), when(c.p.at, c), str(c.p.location) ? `📍 ${c.p.location}` : null].filter(Boolean).join(" · "),
    };
  },
  rdv_check: ({ p }) => {
    const title = str(p.title) ?? "Je afspraak";
    return p.again
      ? { title: `${title}: gaat het nog door?`, body: "Bevestig dat het doorgaat of annuleer. Zonder antwoord wordt het morgen als voorbij gemarkeerd." }
      : { title: `${title}: gaat het door?`, body: "Het is zover! Markeer als voorbij, of annuleer als het niet doorgaat." };
  },
  rdv_auto_done: ({ p }) => ({
    title: `${str(p.title) ?? "Je afspraak"} gemarkeerd als voorbij`,
    body: "Omdat je niet antwoordde, gaan we ervan uit dat het is doorgegaan. Je kunt dit wijzigen in de geschiedenis.",
  }),
  rdv_followup: (c) => {
    const who = list(c.p.names);
    return {
      title: who.length ? `Is je afspraak met ${names(who, "nl")} doorgegaan?` : "Is je afspraak doorgegaan?",
      body: "Bevestig om de datum van de laatste ontmoeting bij te werken, of markeer als geannuleerd.",
    };
  },
  due_digest: ({ p }) => {
    const items = (Array.isArray(p.items) ? p.items : []) as { name: string; days: number }[];
    const count = Number(p.count ?? items.length);
    const parts = items.map((i) => `${i.name} (${i.days < 0 ? `${-i.days} d te laat` : i.days === 0 ? "vandaag" : `over ${i.days} d`})`);
    let body = parts.join(", ");
    if (count > items.length) body += ` en nog ${count - items.length}`;
    const overdue = Number(p.overdue_total ?? 0);
    if (overdue > count) body += ` · ${overdue} te laat in totaal`;
    return { title: count === 1 ? `Tijd om ${items[0]?.name ?? "een contact"} te contacteren` : `${count} contacten om te contacteren`, body };
  },
  birthday: ({ p }) => {
    const v = list(p.names);
    return v.length === 1
      ? { title: `🎂 ${v[0]} is jarig!`, body: "Een berichtje doet vast plezier." }
      : { title: `🎂 ${v.length} verjaardagen vandaag`, body: names(v, "nl", 4) };
  },
  event_new: (c) => ({
    title: `${c.p.name} organiseert ${str(c.p.title) ?? "een evenement"}`,
    body: `${eventLine(c)}. ${c.p.slots ? "Geef in SeeU aan wanneer je kunt." : "Neem deel in SeeU."}`,
  }),
  event_join: (c) => c.p.via_link
    ? {
      title: `${c.p.name} neemt deel aan ${str(c.p.title) ?? "je evenement"}${c.p.rsvp === "pending" ? " (misschien)" : ""} 🔗`,
      body: [str(c.p.shared_by) ? `Via de link van ${c.p.shared_by}` : "Via de uitnodigingslink", eventLine(c, { place: false })].filter(Boolean).join(" · "),
    }
    : { title: `${c.p.name} komt naar ${str(c.p.title) ?? "je evenement"} 🎉`, body: eventLine(c, { place: false }) },
  event_message: (c) => ({ title: `${c.p.name} · ${str(c.p.title) ?? "Chat"}`, body: String(c.p.text ?? "") }),
  event_announcement: (c) => ({ title: `📣 ${str(c.p.title) ?? c.p.name}`, body: String(c.p.text ?? "") }),
  travel_nearby: (c) => {
    const who = list(c.p.names);
    const count = typeof c.p.count === "number" ? c.p.count : who.length;
    const city = str(c.p.city);
    const rest = count - Math.min(who.length, 1);
    const head = rest > 0 ? `${who[0]} en ${others(rest, "nl")}` : who[0] ?? "Iemand";
    return {
      title: `📍 ${head} ${count > 1 ? "wonen" : "woont"} ${city ? `in ${city}` : "in de buurt"}`,
      body: `${eventLine(c)}. Een kans om elkaar te zien tijdens je verblijf?`,
    };
  },
};

const bg: Record<string, (c: Ctx) => Rendered> = {
  test: () => ({ title: "Тестово известие ✅", body: "Напомнянията на SeeU работят на това устройство." }),
  friend_request: ({ p }) => ({
    title: `${p.name}${str(p.username) ? ` (@${p.username})` : ""} ви добави в SeeU`,
    body: "Приемете заявката, за да споделяте срещи и снимки.",
  }),
  friend_accept: ({ p }) => ({ title: `${p.name} прие заявката ви`, body: "Вече можете да предлагате срещи." }),
  wave: ({ p }) => ({
    title: `👋 ${p.name} иска да се видите`,
    body: p.has_contact
      ? "Предложете среща: този контакт е най-горе в списъка ви „За скорошна среща“."
      : "Предложете среща в SeeU.",
  }),
  rdv_invite: (c) => ({
    title: c.p.past
      ? `${c.p.name} споделя среща с вас`
      : c.p.slots ? `${c.p.name} търси дата за среща с вас` : `${c.p.name} ви предлага среща`,
    body: `${eventLine(c)}. ${c.p.slots ? "Посочете в SeeU кога сте свободни." : "Приемете или откажете в SeeU."}`,
  }),
  rdv_response: (c) => ({
    title: c.p.answer === "accepted" ? `${c.p.name} прие срещата ви ✅` : `${c.p.name} отказа срещата ви`,
    body: eventLine(c, { place: false }),
  }),
  rdv_change: (c) => {
    const n = c.p.name;
    switch (c.p.change) {
      case "done": return { title: `${n} потвърди срещата ви ✅`, body: `${eventLine(c, { place: false })}. Периодът ви започва отначало.` };
      case "cancelled": return { title: `${n} отмени срещата`, body: eventLine(c, { place: false }) };
      case "replanned": return { title: `${n} планира срещата отново`, body: eventLine(c) };
      case "date_chosen": return { title: `📅 ${n} избра датата`, body: eventLine(c) };
      default: return { title: `${n} премести срещата`, body: `Нова дата: ${eventLine(c)}` };
    }
  },
  rdv_reminder: (c) => {
    const m = Number(c.p.minutes ?? 30);
    const w = m <= 1 ? "сега" : m < 90 ? `след ${Math.round(m)} мин` : `в ${time(c.p.at, c)}`;
    const who = list(c.p.names);
    return {
      title: who.length ? `Среща с ${names(who, "bg")} ${w}` : `Среща ${w}`,
      body: [str(c.p.title), when(c.p.at, c), str(c.p.location) ? `📍 ${c.p.location}` : null].filter(Boolean).join(" · "),
    };
  },
  rdv_check: ({ p }) => {
    const title = str(p.title) ?? "Вашата среща";
    return p.again
      ? { title: `${title}: все още ли е в сила?`, body: "Потвърдете или отменете. Без отговор утре ще бъде отбелязано като минало." }
      : { title: `${title}: състоя ли се?`, body: "Време е! Отбележете като минало или отменете, ако няма да се състои." };
  },
  rdv_auto_done: ({ p }) => ({
    title: `${str(p.title) ?? "Вашата среща"}: отбелязано като минало`,
    body: "Тъй като не отговорихте, приехме, че се е състояло. Можете да го промените в историята.",
  }),
  rdv_followup: (c) => {
    const who = list(c.p.names);
    return {
      title: who.length ? `Състоя ли се срещата ви с ${names(who, "bg")}?` : "Състоя ли се срещата ви?",
      body: "Потвърдете, за да се обнови датата на последното виждане, или отбележете срещата като отменена.",
    };
  },
  due_digest: ({ p }) => {
    const items = (Array.isArray(p.items) ? p.items : []) as { name: string; days: number }[];
    const count = Number(p.count ?? items.length);
    const parts = items.map((i) => `${i.name} (${i.days < 0 ? `закъснение ${-i.days} дн.` : i.days === 0 ? "днес" : `след ${i.days} дн.`})`);
    let body = parts.join(", ");
    if (count > items.length) body += ` и още ${count - items.length}`;
    const overdue = Number(p.overdue_total ?? 0);
    if (overdue > count) body += ` · общо закъснели: ${overdue}`;
    return { title: count === 1 ? `Време е да се свържете с ${items[0]?.name ?? "един контакт"}` : `${count} контакта, с които да се свържете`, body };
  },
  birthday: ({ p }) => {
    const v = list(p.names);
    return v.length === 1
      ? { title: `🎂 ${v[0]} има рожден ден!`, body: "Едно кратко съобщение ще донесе радост." }
      : { title: `🎂 ${v.length} рождени дни днес`, body: names(v, "bg", 4) };
  },
  event_new: (c) => ({
    title: `${c.p.name} организира ${str(c.p.title) ?? "събитие"}`,
    body: `${eventLine(c)}. ${c.p.slots ? "Посочете в SeeU кога сте свободни." : "Присъединете се в SeeU."}`,
  }),
  event_join: (c) => c.p.via_link
    ? {
      title: `${c.p.name} се присъедини към ${str(c.p.title) ?? "събитието ви"}${c.p.rsvp === "pending" ? " (може би)" : ""} 🔗`,
      body: [str(c.p.shared_by) ? `Чрез връзката на ${c.p.shared_by}` : "Чрез връзката за покана", eventLine(c, { place: false })].filter(Boolean).join(" · "),
    }
    : { title: `${c.p.name} идва на ${str(c.p.title) ?? "събитието ви"} 🎉`, body: eventLine(c, { place: false }) },
  event_message: (c) => ({ title: `${c.p.name} · ${str(c.p.title) ?? "Чат"}`, body: String(c.p.text ?? "") }),
  event_announcement: (c) => ({ title: `📣 ${str(c.p.title) ?? c.p.name}`, body: String(c.p.text ?? "") }),
  travel_nearby: (c) => {
    const who = list(c.p.names);
    const count = typeof c.p.count === "number" ? c.p.count : who.length;
    const city = str(c.p.city);
    const rest = count - Math.min(who.length, 1);
    const head = rest > 0 ? `${who[0]} и ${others(rest, "bg")}` : who[0] ?? "Някой";
    return {
      title: `📍 ${head} ${count > 1 ? "живеят" : "живее"} ${city ? `в ${city}` : "наблизо"}`,
      body: `${eventLine(c)}. Повод да се видите по време на престоя ви?`,
    };
  },
};

const templates: Record<Lang, Record<string, (c: Ctx) => Rendered>> = { fr, en, nl, bg };

export function render(kind: string, params: Params, locale: string | null, tz: string | null): Rendered | null {
  const lang = langOf(locale);
  const t = templates[lang][kind] ?? fr[kind];
  if (!t) return null;
  return t({ p: params ?? {}, tz: tz || "Europe/Paris", lang });
}

export const emailChrome: Record<Lang, { more: string; unsubscribe: string }> = {
  fr: {
    more: "Ouvrez l'application SeeU pour en savoir plus.",
    unsubscribe: "Vous pouvez désactiver ces emails dans Réglages → Notifications.",
  },
  en: {
    more: "Open the SeeU app to find out more.",
    unsubscribe: "You can turn these emails off in Settings → Notifications.",
  },
  nl: {
    more: "Open de SeeU-app voor meer informatie.",
    unsubscribe: "Je kunt deze e-mails uitschakelen via Instellingen → Meldingen.",
  },
  bg: {
    more: "Отворете приложението SeeU, за да научите повече.",
    unsubscribe: "Можете да изключите тези имейли от Настройки → Известия.",
  },
};
