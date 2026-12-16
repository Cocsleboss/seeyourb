import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { loadLanguage } from "@/lib/i18n";
import {
  addFrequency,
  addMonths,
  birthdayInYear,
  calendarDaysBetween,
  dueInfo,
  effectiveDueDate,
  formatDate,
  formatDateLong,
  formatDayMonth,
  frequencyLabel,
  greeting,
  humanizeDays,
  isLeapYear,
  monthLabel,
  monthShort,
  nextBirthday,
  nextQuarterHour,
  noDueDate,
  relativeDayLabel,
  resetClock,
  setClock,
  shortDays,
  unitLabel,
} from "./dates";
import {
  bestSlots,
  eventInputToRow,
  feedEventDisplayTitle,
  feedEventJoined,
  linkedEventDisplayTitle,
  linkedEventJoined,
  parseFeedEvent,
  parseLinkedEvent,
  parseEventSlot,
  parseRendezvous,
  rdvDisplayTitle,
  rdvNeedsConfirmation,
  rdvPhase,
  rdvTitle,
  parseEventInfo,
  type EventSlot,
} from "./events";
import {
  contactCategoryLabel,
  contactInputToRow,
  parseContact,
  parseProfile,
  profileFirstName,
  profileHasHome,
  profileHomeLabel,
  profileName,
  type Contact,
} from "./people";
import { parseUserProfile } from "./social";
import {
  birthdaysThisWeek,
  birthdaysToday,
  contactMatches,
  groupByDue,
  groupOrdered,
  invitesToAnswer,
  onlyMarked,
  overdueCount,
  toRecontact,
  usedCategories,
} from "./selectors";
import {
  cleanEmail,
  cleanPhone,
  dedupeImported,
  emailKey,
  nameKey,
  phoneKey,
  type ImportedContact,
} from "./contactImport";
import { compareNames, initials, joinNames, matchesQuery, normalizeLink, normalizeText, normalizeUsername, suggestUsername, usernameFormatError } from "./text";
import { eventInviteLink, eventLink, parseLinkTarget, profileLink } from "@/lib/links";
import { defaultAdSettings, dayMomentAt, parseAdSettings, parsePartnerAd, partnersFor } from "./ads";
import { AppError, errorMessage, isBannedError, onAccountBanned, translateAuthError, translateDbError, unwrap } from "@/lib/errors";
import { eventVisibilityLabel, reportReasonLabel, reportReasonValue, rdvStatusLabel, rsvpLabel } from "./common";

function contact(name: string, due: string, extras: Partial<Contact> = {}): Contact {
  return {
    ...parseContact({
    id: name,
    user_id: "u",
    name,
    frequency_value: 1,
    frequency_unit: "months",
    next_due_date: due,
    last_meeting_date: "2026-01-01",
    }),
    ...extras,
  };
}

function eventSlot(id: string, yes: number, maybe: number): EventSlot {
  return parseEventSlot({ id, starts_at: "2026-12-01T10:00:00Z", yes, maybe });
}

beforeAll(async () => loadLanguage("fr"));
afterEach(() => resetClock());

describe("domain dates", () => {
  it("adds frequency using real calendar months and leap days", () => {
    expect(addMonths(new Date(2027, 0, 31), 1)).toEqual(new Date(2027, 1, 28));
    expect(addMonths(new Date(2028, 0, 31), 1)).toEqual(new Date(2028, 1, 29));
    expect(addFrequency(new Date(2026, 10, 12), 2, "months")).toEqual(new Date(2027, 0, 12));
    expect(addFrequency(new Date(2028, 1, 29), 1, "years")).toEqual(new Date(2029, 1, 28));
    expect(addFrequency(new Date(2026, 2, 28), 2, "days")).toEqual(new Date(2026, 2, 30));
    expect(addFrequency(new Date(2026, 9, 20), 2, "weeks")).toEqual(new Date(2026, 10, 3));
  });

  it("handles due-date rounding, snoozes, and no reminder", () => {
    setClock(() => new Date(2026, 10, 14, 20, 15));
    expect(humanizeDays(1)).toBe("1 jour");
    expect(humanizeDays(15)).toBe("2 semaines");
    expect(humanizeDays(59)).toBe("8 semaines");
    expect(humanizeDays(60)).toBe("2 mois");
    expect(humanizeDays(95)).toBe("3 mois");
    expect(humanizeDays(349)).toBe("11 mois");
    expect(humanizeDays(400)).toBe("1 an");
    expect(humanizeDays(550)).toBe("1 an et demi");
    expect(humanizeDays(800)).toBe("2 ans");
    expect(shortDays(3)).toBe("3 j");
    expect(shortDays(20)).toBe("3 sem.");

    const late = dueInfo(contact("late", "2026-11-11"));
    expect([late.kind, late.days, late.label, late.short]).toEqual(["overdue", -3, "En retard de 3 jours", "-3 j"]);
    expect(dueInfo(contact("today", "2026-11-14")).kind).toBe("today");
    expect(dueInfo(contact("soon", "2026-11-19")).label).toBe("À revoir dans 5 jours");
    expect(dueInfo(contact("later", "2026-11-22")).kind).toBe("ok");
    expect(effectiveDueDate(contact("snooze", "2026-11-11", { snoozeUntil: "2026-11-21" }))).toBe("2026-11-21");
    expect(effectiveDueDate(contact("early", "2026-11-11", { snoozeUntil: "2026-11-01" }))).toBe("2026-11-11");
    expect(dueInfo(contact("never", noDueDate)).kind).toBe("none");
    expect(toRecontact([contact("never", noDueDate)])).toEqual([]);
    expect(overdueCount([contact("never", noDueDate)])).toBe(0);
    expect(frequencyLabel(1, "weeks")).toBe("toutes les semaines");
    expect(frequencyLabel(3, "weeks")).toBe("toutes les 3 semaines");
    expect(unitLabel("years", 1)).toBe("an");
  });

  it("formats localized dates, birthdays and greetings", () => {
    setClock(() => new Date(2026, 10, 14, 20, 15));
    expect(formatDate(new Date(2026, 10, 12))).toBe("12 nov. 2026");
    expect(formatDateLong(new Date(2026, 10, 12))).toBe("jeudi 12 novembre 2026");
    expect(formatDayMonth(new Date(2026, 10, 14))).toBe("Samedi 14 novembre");
    expect(relativeDayLabel(new Date(2026, 10, 15, 9))).toBe("Demain");
    expect(relativeDayLabel(new Date(2026, 10, 13, 9))).toBe("Hier");
    expect(monthShort(new Date(2026, 10, 14))).toBe("NOV");
    expect(monthLabel(new Date(2026, 10, 14))).toBe("Novembre 2026");
    expect(calendarDaysBetween(new Date(2026, 2, 7), new Date(2026, 2, 9))).toBe(2);
    expect(nextQuarterHour(new Date(2026, 0, 1, 10, 0))).toEqual(new Date(2026, 0, 1, 10, 15));
    expect(nextQuarterHour(new Date(2026, 0, 1, 10, 52))).toEqual(new Date(2026, 0, 1, 11));
    expect(nextBirthday("2003-11-29")).toEqual({ days: 15, age: 23 });
    expect(nextBirthday("1996-11-14")?.days).toBe(0);
    expect(nextBirthday("1996-11-13")?.days).toBe(364);
    expect(isLeapYear(2028)).toBe(true);
    expect(birthdayInYear(new Date(2000, 1, 29), 2027)).toEqual(new Date(2027, 1, 28));
    expect(greeting(new Date(2026, 0, 1, 4))).toBe("Bonne nuit");
    expect(greeting(new Date(2026, 0, 1, 18))).toBe("Bonsoir");
  });

  it("observes leap-day birthdays on February 28 in non-leap years", () => {
    setClock(() => new Date(2027, 1, 28, 9));
    expect(nextBirthday("2000-02-29")?.days).toBe(0);
    setClock(() => new Date(2028, 1, 28, 9));
    expect(nextBirthday("2000-02-29")?.days).toBe(1);
  });

  it("uses localized plural messages in Dutch and Bulgarian", async () => {
    try {
      await loadLanguage("nl");
      expect(humanizeDays(550)).toBe("anderhalf jaar");
      await loadLanguage("bg");
      expect(humanizeDays(3)).toBe("3 дни");
    } finally {
      await loadLanguage("fr");
    }
  });
});

describe("text and contact import", () => {
  it("normalizes names and produces stable contact labels", () => {
    expect(normalizeText("Hélène ")).toBe("helene");
    expect(matchesQuery("Hélène Dupont", "DUP")).toBe(true);
    expect(matchesQuery(null, "")).toBe(true);
    expect(compareNames("A", "B")).toBeLessThan(0);
    expect(initials("Marie Dupont")).toBe("MD");
    expect(initials("Cocsi_bucci")).toBe("CO");
    expect(initials("")).toBe("?");
    expect(joinNames(["A", "B", "C", "D", "E"])).toBe("A, B, C et 2 autres");
    expect(contactCategoryLabel(contact("a", "2027-01-01", { categories: ["Amis", "Pro"] }))).toBe("Amis · Pro");
    expect(normalizeUsername("@Élodie Martin!")).toBe("elodiemartin");
    expect(usernameFormatError("ab")).not.toBeNull();
    expect(usernameFormatError("marie.d")).toBeNull();
    expect(suggestUsername("Jean Pierre")).toBe("jean.pierre");
    expect(normalizeLink("poker.be/soiree")).toBe("https://poker.be/soiree");
    expect(normalizeLink("chez moi")).toBeNull();
  });

  it("cleans import fields and deduplicates selected contacts", () => {
    expect(cleanPhone(" tel:+33 6 12 34 56 78;ext=12 ")).toBe("+33 6 12 34 56 78");
    expect(cleanEmail("mailto:LEA@x.fr")).toBe("lea@x.fr");
    expect(phoneKey("06 12 34 56 78")).toBe(phoneKey("+33 6 12 34 56 78"));
    expect(phoneKey("0033612345678")).toBe("612345678");
    expect(nameKey("HÉLÈNE")).toBe("helene");
    expect(emailKey(" ")).toBeNull();

    const imports: ImportedContact[] = [
      { key: "1", name: "Hélène", phone: "0612345678", email: null, birthday: null, notes: null },
      { key: "2", name: "Paul", phone: "+33 6 12 34 56 78", email: null, birthday: null, notes: null },
      { key: "3", name: "Léa", phone: null, email: "LEA@x.fr", birthday: null, notes: null },
      { key: "4", name: "lea", phone: null, email: null, birthday: null, notes: null },
      { key: "5", name: "Marc", phone: null, email: "marc@x.fr", birthday: null, notes: null },
    ];
    const result = dedupeImported(imports, [
      { name: "helene", phone: null, email: null },
      { name: "Zoé", phone: null, email: "marc@x.fr" },
    ]);
    expect(result.fresh.map(({ key }) => key)).toEqual(["2", "3"]);
    expect([result.alreadyThere, result.duplicates]).toEqual([2, 1]);
  });
});

describe("selectors", () => {
  it("sorts recontact groups, birthdays and categories", () => {
    setClock(() => new Date(2026, 10, 14, 20, 15));
    const contacts = [
      contact("far", "2027-01-01"),
      contact("marked", "2027-01-01", { seeSoon: true }),
      contact("soon", "2026-11-18"),
      contact("late", "2026-11-01"),
      contact("birthday", "2027-01-01", { birthday: "1990-11-14", categories: ["Famille"] }),
    ];
    expect(toRecontact(contacts).map(({ name }) => name)).toEqual(["marked", "late", "soon"]);
    expect(onlyMarked(toRecontact(contacts)[0])).toBe(true);
    expect(overdueCount(contacts)).toBe(1);
    expect(birthdaysToday(contacts).map(({ name }) => name)).toEqual(["birthday"]);
    expect(usedCategories(contacts)).toEqual(["Famille"]);
    const groups = groupByDue([
      contact("a", "2026-11-01"),
      contact("b", "2026-11-14"),
      contact("c", "2026-11-21"),
      contact("d", "2026-11-22"),
    ]);
    expect(groups.overdue).toHaveLength(1);
    expect(groups.thisWeek.map(({ name }) => name)).toEqual(["b", "c"]);
    expect(groups.upToDate.map(({ name }) => name)).toEqual(["d"]);
    expect(contactMatches(contact("Hélène", "2027-01-01"), "helene")).toBe(true);
    expect(groupOrdered(["a", "a", "b"], (x) => x)).toEqual([["a", ["a", "a"]], ["b", ["b"]]]);
    expect(birthdaysThisWeek([contact("in3", "2027-01-01", { birthday: "1990-11-17" })]).map(([c]) => c.name)).toEqual(["in3"]);
  });

  it("parses profile/contact rows with privacy defaults and serializes editable fields", () => {
    const empty = parseProfile({ id: "u" });
    expect([empty.publicProfile, [...empty.publicFields], empty.publicEvents, empty.friendsSeeCity, profileHasHome(empty)])
      .toEqual([false, ["avatar", "name"], "none", true, false]);
    const profile = parseProfile({
      id: "u",
      display_name: "Marie Dupont",
      username: "marie",
      email: "marie@example.test",
      public_profile: true,
      public_fields: ["city", "bio", "email"],
      public_events: "selected",
      home_city: "Lyon",
      home_country: "France",
      home_lat: 45.76,
      home_lng: 4.84,
      banned_at: "2026-11-18T10:00:00Z",
    });
    expect([profileName(profile), profileFirstName(profile), profileHomeLabel(profile), profile.publicFields.has("bio")])
      .toEqual(["Marie Dupont", "Marie", "Lyon, France", true]);
    expect(profile.bannedAt).toBeInstanceOf(Date);
    expect(contactInputToRow({ name: "  Hélène ", categories: [" Famille ", "Famille", ""], frequencyUnit: "never" }))
      .toEqual({
        name: "Hélène", categories: ["Famille"], phone: null, email: null, birthday: null, notes: null,
        last_meeting_date: null, frequency_value: 1, frequency_unit: "never", city: null, country: null, lat: null, lng: null,
      });
    expect(parseEventInfo({ id: "e", organizer_id: "u" }).visibility).toBe("private");
    expect([rdvStatusLabel("valide"), eventVisibilityLabel("contacts"), rsvpLabel("pending")]).toEqual(["A eu lieu", "Entre amis", "À confirmer"]);
    expect(reportReasonValue("fake_profile")).toBe("fake_profile");
    expect(reportReasonLabel("fake_profile")).not.toBe("");
    const user = parseUserProfile({
      user_id: "u2", username: "marie", relation: "received", mutual_friends: 2,
      events: [{ id: "e", starts_at: "2026-12-01T19:00:00Z", visibility: "contacts", role: "organizer" }],
    });
    expect([user.relation, user.mutualFriends, user.events[0].isOrganizer]).toEqual(["received", 2, true]);
  });

  it("keeps only unanswered invites that still matter", () => {
    setClock(() => new Date(2026, 11, 12, 15));
    const make = (id: string, appointmentAt: string, status = "planifie", toRdvId: string | null = null) => ({
      id, rdvId: `r-${id}`, toRdvId, fromUser: "u", fromName: "Marie",
      title: null, location: null, appointmentAt: new Date(appointmentAt), rdvStatus: status as "planifie" | "valide" | "annule",
    });
    expect(invitesToAnswer([
      make("old", "2026-11-20T20:00:00"),
      make("today", "2026-12-12T09:00:00"),
      make("next", "2026-12-19T20:00:00"),
      make("done", "2026-11-20T20:00:00", "valide"),
      make("vote", "2026-11-30T20:00:00", "planifie", "mine"),
    ], new Set(["mine"])).map(({ id }) => id)).toEqual(["today", "next", "done", "vote"]);
  });
});

describe("events, ads, links and errors", () => {
  it("parses event data and derives phase, titles and slot ranking", () => {
    const rdv = parseRendezvous({
      id: "r", user_id: "me", appointment_at: "2026-11-13T12:00:00Z", status: "planifie", event_id: "e",
      events: { id: "e", organizer_id: "me", slots_open: false }, contact_rendezvous: [],
    });
    expect(rdvPhase(rdv, new Date("2026-11-14T20:00:00Z"))).toBe("past");
    expect(rdvNeedsConfirmation(rdv, new Date("2026-11-14T20:00:00Z"))).toBe(true);
    const poll = parseRendezvous({
      id: "poll", user_id: "me", appointment_at: "2026-11-13T12:00:00Z", status: "planifie", event_id: "e",
      events: { id: "e", organizer_id: "me", slots_open: true }, contact_rendezvous: [],
    });
    expect(rdvNeedsConfirmation(poll, new Date("2026-11-14T20:00:00Z"))).toBe(false);
    expect(rdvDisplayTitle(rdv)).toBe("Rendez-vous");
    expect(rdvTitle(" Poker ", ["A"])).toBe("Poker");
    expect(bestSlots([eventSlot("a", 2, 2), eventSlot("b", 3, 0)]).map(({ id }) => id)).toEqual(["a", "b"]);
    expect(bestSlots([eventSlot("a", 0, 0)])).toEqual([]);
    const feed = parseFeedEvent({ id: "e", organizer_id: "o", organizer_name: "Marie", appointment_at: "2026-12-01T10:00:00Z", my_rdv_id: "r", my_rsvp: "declined" });
    expect(feedEventJoined(feed)).toBe(false);
    expect(feedEventDisplayTitle(feed)).toBe("Événement de Marie");
    const linked = parseLinkedEvent({ event_id: "e", starts_at: "2026-12-01T10:00:00Z", organizer_id: "o", organizer_name: "Tom", my_rdv_id: "r", my_rsvp: "accepted", title: " " });
    expect(linkedEventJoined(linked)).toBe(true);
    expect(linkedEventDisplayTitle(linked)).toBe("Événement de Tom");
    expect(parseEventSlot({ id: "slot", starts_at: "2026-12-01T10:00:00Z", yes_names: ["Marie"] }).yesNames).toEqual(["Marie"]);
    const row = eventInputToRow({ appointmentAt: new Date("2026-12-01T10:00:00Z"), contactIds: ["a", "a"] });
    expect(row.contact_ids).toEqual(["a"]);
    expect(row.appointment_at).toBe("2026-12-01T10:00:00.000Z");
  });

  it("matches the partner ads time recommendations", () => {
    const ad = (category: string) => parsePartnerAd({ id: category, title: category, category, lat: 0, lng: 0 });
    const all = ["bar", "restaurant", "party", "cafe", "other", "activity"].map(ad);
    expect(dayMomentAt(4)).toBe("evening");
    expect(dayMomentAt(5)).toBe("morning");
    expect(partnersFor(all, null)).toEqual(all);
    expect(partnersFor(all, "morning").map(({ category }) => category)).toEqual(["cafe", "activity", "restaurant", "other"]);
    expect(partnersFor(all, "evening").map(({ category }) => category)).toEqual(["bar", "party", "restaurant", "cafe", "other", "activity"]);
    expect(partnersFor([ad("bar")], "morning")).toEqual([]);
    expect(parseAdSettings({}).feedFirst).toBe(defaultAdSettings.feedFirst);
  });

  it("parses shareable links and maps server/auth errors", () => {
    const token = "Ab3_-Ab3_-Ab3_-Ab3_-Ab3_-Ab3_-Ab3_-xyz";
    expect(profileLink("andrea")).toContain("/@andrea");
    expect(eventLink("0f8c2d3e-1111-4222-8333-944445555666")).toContain("/e/0f8c2d3e");
    expect(eventInviteLink(token)).toContain(`/j/${token}`);
    expect(parseLinkTarget("https://example.test/@Andrea")?.location).toBe("/u/andrea");
    expect(parseLinkTarget(`seeu://app/j/${token}`)?.location).toBe(`/j/${token}`);
    expect(parseLinkTarget("/friends?q=%40tom")?.location).toBe("/friends?q=tom");
    expect(parseLinkTarget("/u/a")).toBeNull();
    expect(isBannedError({ message: "user is banned" })).toBe(true);
    const callback = vi.fn();
    const unsubscribe = onAccountBanned(callback);
    expect(errorMessage({ message: "seeu:banned" })).toBeTruthy();
    expect(callback).toHaveBeenCalledOnce();
    unsubscribe();
    expect(translateDbError("seeu:not_friends")).not.toBe("");
    expect(translateAuthError("invalid login credentials")).not.toBe("");
    const original = new Error("original");
    expect(() => unwrap({ data: null, error: original })).toThrow(original);
    expect(errorMessage(new AppError("localized"))).toBe("localized");
  });
});
