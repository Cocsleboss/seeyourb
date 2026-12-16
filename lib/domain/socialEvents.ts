import {
  booleanValue,
  integerValue,
  parseEventVisibility,
  parseRsvp,
  parseTimestamp,
  Row,
  requiredString,
  requiredTimestamp,
  stringValue,
  trimmedString,
  type EventVisibility,
  type Rsvp,
} from "./common";
import { t } from "@/lib/i18n";

export interface ProfileEvent {
  id: string;
  title: string | null;
  location: string | null;
  startsAt: Date;
  slotsOpen: boolean;
  visibility: EventVisibility;
  going: number;
  isOrganizer: boolean;
  organizerName: string;
  myRdvId: string | null;
  myRsvp: Rsvp | null;
}

export function parseProfileEvent(row: Row): ProfileEvent {
  return {
    id: requiredString(row, "id"),
    title: trimmedString(row.title),
    location: trimmedString(row.location),
    startsAt: requiredTimestamp(row, "starts_at"),
    slotsOpen: booleanValue(row.slots_open, false),
    visibility: row.visibility === null || row.visibility === undefined ? "public" : parseEventVisibility(row.visibility),
    going: integerValue(row.going, 1),
    isOrganizer: row.role === "organizer",
    organizerName: stringValue(row.organizer_name) ?? "SeeU",
    myRdvId: stringValue(row.my_rdv_id),
    myRsvp: parseRsvp(row.my_rsvp),
  };
}

export function profileEventDisplayTitle(event: ProfileEvent): string {
  return event.title ?? t("eventBy", { name: event.organizerName });
}

export function profileEventPath(event: ProfileEvent): string {
  return event.myRdvId !== null && event.myRsvp !== "declined" ? `/rdv/${event.myRdvId}` : `/event/${event.id}`;
}
