import { t } from "@/lib/i18n";

export class AppError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AppError";
  }
}

type BanListener = () => void;
const banListeners = new Set<BanListener>();

export function onAccountBanned(callback: BanListener): () => void {
  banListeners.add(callback);
  return () => banListeners.delete(callback);
}

function notifyAccountBanned(): void {
  for (const listener of banListeners) listener();
}

function errorText(error: unknown): string {
  if (typeof error === "string") return error;
  if (error instanceof Error) return error.message;
  if (typeof error === "object" && error !== null && "message" in error && typeof error.message === "string") return error.message;
  return String(error);
}

export function isBannedError(error: unknown): boolean {
  const message = errorText(error).toLowerCase();
  const code = typeof error === "object" && error !== null && "code" in error ? String(error.code ?? "").toLowerCase() : "";
  return `${message} ${code}`.includes("seeu:banned") || `${message} ${code}`.includes("user is banned") || `${message} ${code}`.includes("user_banned");
}

export function errorMessage(error: unknown): string {
  if (error instanceof AppError) return error.message;
  if (isBannedError(error)) {
    notifyAccountBanned();
    return t("errAccountBanned");
  }
  const message = errorText(error);
  const name = error instanceof Error ? error.name : "";
  if (name.startsWith("Auth")) return translateAuthError(message);
  if (name === "PostgrestError" || name.startsWith("Storage") || (typeof error === "object" && error !== null && "code" in error)) {
    return translateDbError(message);
  }
  if (/failed to fetch|networkerror|load failed|network connection/i.test(message)) {
    return t("errNetwork");
  }
  return t("errGeneric");
}

function serverMessage(message: string): string | null {
  const code = /seeu:([a-z_]+)/.exec(message)?.[1];
  const text = message.trim();
  const matched = (value: string, legacy: string) => code === value || text.startsWith(legacy);
  const key =
    (matched("not_signed_in", "Non connecté") && "not_signed_in") ||
    (matched("not_friends", "Cette personne ne fait pas partie") && "not_friends") ||
    (matched("no_longer_friends", "Vous n'êtes plus amis") && "no_longer_friends") ||
    (matched("rdv_not_found", "Rendez-vous introuvable") && "rdv_not_found") ||
    (matched("invite_not_found", "Invitation introuvable") && "invite_not_found") ||
    (matched("rdv_gone", "Ce rendez-vous n'existe plus") && "rdv_gone") ||
    (matched("rdv_cancelled", "Ce rendez-vous est annulé") && "rdv_cancelled") ||
    (matched("wave_already", "Vous lui avez déjà fait signe") && "wave_already") ||
    (matched("already_answered", "Vous avez déjà répondu") && "already_answered") ||
    (matched("bad_answer", "Réponse invalide") && "bad_answer") ||
    (matched("request_not_found", "Demande introuvable") && "request_not_found") ||
    code;
  switch (key) {
    case "not_signed_in": return t("errSessionExpired");
    case "not_friends": return t("errNotFriends");
    case "no_longer_friends": return t("errNoLongerFriends");
    case "rdv_not_found": return t("errRdvNotFound");
    case "invite_not_found": return t("errInviteNotFound");
    case "rdv_gone": return t("errRdvGone");
    case "rdv_cancelled": return t("errRdvCancelled");
    case "wave_already": return t("errWaveAlready");
    case "already_answered": return t("errAlreadyAnswered");
    case "bad_answer": return t("errBadAnswer");
    case "request_not_found": return t("errRequestNotFound");
    case "not_organizer": return t("errNotOrganizer");
    case "username_fixed": return t("usernameFixed");
    case "bad_link": return t("errBadLink");
    case "organizer_no_vote": return t("slotsPollHelpOrganizer");
    case "public_not_allowed": return t("errPublicNotAllowed");
    case "slots_closed": return t("errSlotsClosed");
    case "slots_not_allowed": return t("errSlotsNotAllowed");
    case "too_many_slots": return t("errTooManySlots");
    case "event_not_visible": return t("errEventNotVisible");
    case "blocked": return t("errBlocked");
    case "chat_read_only": return t("errChatReadOnly");
    case "photos_organizer_only": return t("errPhotosOrganizerOnly");
    case "not_participant": return t("errNotParticipant");
    case "banned": return t("errAccountBanned");
    case "forbidden_field": return t("errForbiddenField");
    case "too_many_reports": return t("errTooManyReports");
    case "report_target_not_found": return t("errReportTarget");
    case "report_self": return t("errReportSelf");
    case "link_invalid": return t("errLinkInvalid");
    case "removed_from_event": return t("errRemovedFromEvent");
    default: return null;
  }
}

export function translateDbError(message: string): string {
  const server = serverMessage(message);
  if (server !== null) return server;
  const lower = message.toLowerCase();
  if (/failed to fetch|load failed|network/.test(lower)) return t("errNetwork");
  if (lower.includes("jwt") || lower.includes("not authenticated") || lower.includes("refresh_token")) return t("errSessionExpired");
  if (lower.includes("row-level security")) return t("errForbidden");
  if (lower.includes("idx_profiles_username")) return t("errUsernameTaken");
  if (lower.includes("profiles_username_format")) return t("errUsernameInvalid");
  if (lower.includes("idx_contacts_linked_user")) return t("errFriendAlreadyLinked");
  if (lower.includes("duplicate key")) return t("errDuplicate");
  if (lower.includes("payload too large") || lower.includes("maximum allowed size")) return t("errFileTooLarge");
  return t("errGeneric");
}

export function translateAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes("captcha")) return t("errCaptcha");
  if (lower.includes("banned")) return t("errAccountBanned");
  if (lower.includes("invalid login credentials") || lower.includes("invalid_credentials")) return t("errBadCredentials");
  if (lower.includes("email not confirmed")) return t("errEmailNotConfirmed");
  if (lower.includes("already registered") || lower.includes("already been registered") || lower.includes("user_already_exists")) return t("errEmailTaken");
  if (lower.includes("password should be at least") || lower.includes("weak_password") || lower.includes("password is too short")) return t("errWeakPassword");
  if (lower.includes("rate limit") || lower.includes("too many requests") || lower.includes("over_email_send_rate_limit") || lower.includes("security purposes")) return t("errRateLimit");
  if (lower.includes("signups not allowed") || (lower.includes("signup") && lower.includes("disabled"))) return t("errSignupsDisabled");
  if (lower.includes("invalid email") || lower.includes("validate email") || lower.includes("unable to validate")) return t("errInvalidEmail");
  if (lower.includes("same password") || lower.includes("different from the old")) return t("errSamePassword");
  if (lower.includes("code verifier")) return t("errLinkOtherDevice");
  if (lower.includes("expired") || lower.includes("otp") || lower.includes("invalid flow state") || lower.includes("flow_state")) return t("errLinkExpired");
  if (lower.includes("session") && lower.includes("missing")) return t("errSessionExpired");
  if (/network|failed to fetch|load failed/.test(lower)) return t("errNetwork");
  return t("errGeneric");
}

/** Data of a Supabase answer; throws its error as is (the code is needed by errorMessage). */
export function unwrap<T>(result: { data: T | null; error: unknown }): T {
  if (result.error) throw result.error;
  return result.data as T;
}
