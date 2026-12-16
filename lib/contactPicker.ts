import { cleanEmail, cleanPhone, nextImportKey, type ImportedContact } from "@/lib/domain/contactImport";
import { t } from "@/lib/i18n";
import { AppError } from "@/lib/errors";

interface PickerContact {
  name?: string[];
  tel?: string[];
  email?: string[];
}

interface ContactsManager {
  select(properties: string[], options?: { multiple?: boolean }): Promise<PickerContact[]>;
  getProperties?(): Promise<string[]>;
}

declare global {
  interface Navigator {
    contacts?: ContactsManager;
  }
}

export function contactPickerSupported(): boolean {
  if (typeof navigator === "undefined") return false;
  return typeof navigator.contacts?.select === "function";
}

export async function pickPhoneContacts(): Promise<ImportedContact[]> {
  const manager = typeof navigator === "undefined" ? undefined : navigator.contacts;
  if (!manager) throw new AppError(t("webContactPickerUnavailable"));
  let picked: PickerContact[];
  try {
    picked = await manager.select(["name", "tel", "email"], { multiple: true });
  } catch (error) {
    const name = error instanceof Error ? error.name : "";
    if (name === "InvalidStateError") throw new AppError(t("webContactPickerBusy"));
    if (name === "SecurityError") throw new AppError(t("webContactPickerBlocked"));
    throw new AppError(t("webContactPickerFailed"));
  }
  return picked.map(fromPicker).filter((contact): contact is ImportedContact => contact !== null);
}

function fromPicker(contact: PickerContact): ImportedContact | null {
  const name = contact.name?.map((value) => value.trim()).find(Boolean) ?? "";
  const phone = cleanPhone(contact.tel?.[0]);
  const email = cleanEmail(contact.email?.[0]);
  const finalName = name || phone || email;
  if (!finalName) return null;
  return { key: nextImportKey(), name: finalName.slice(0, 120), phone, email, birthday: null, notes: null };
}
