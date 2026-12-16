"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/data/api";
import { refreshData } from "@/lib/data/queries";
import { contactInputToRow, type Contact, type ContactInput } from "@/lib/domain/models";

export interface ContactSaveResult {
  contact: Contact;
  followupError?: unknown;
}

export interface ContactSaveInput {
  existing: Contact | null;
  input: ContactInput;
  photo?: Blob | null;
  friendRequest?: { username: string } | null;
}

export function useContactActions() {
  const queryClient = useQueryClient();
  const afterSuccess = () => refreshData(queryClient);

  const save = useMutation({
    mutationFn: async ({ existing, input, photo, friendRequest }: ContactSaveInput): Promise<ContactSaveResult> => {
      let contact = existing ? await api.updateContact(existing.id, contactInputToRow(input)) : await api.createContact(input);
      try {
        if (photo !== undefined && (photo !== null || contact.photoPath !== null)) {
          contact = await api.setContactPhoto(contact, photo);
        }
        if (!existing && friendRequest?.username) {
          await api.sendFriendRequest(friendRequest.username, contact.id);
        }
        return { contact };
      } catch (followupError) {
        if (existing) throw followupError;
        return { contact, followupError };
      }
    },
    onSuccess: afterSuccess,
  });
  const bulkCreate = useMutation({ mutationFn: (inputs: ContactInput[]) => api.createContacts(inputs), onSuccess: afterSuccess });
  const remove = useMutation({ mutationFn: (contact: Contact) => api.deleteContact(contact), onSuccess: afterSuccess });
  const seen = useMutation({
    mutationFn: ({ contactId, date, notes }: { contactId: string; date: Date; notes: string }) =>
      api.logMeeting([contactId], date, notes),
    onSuccess: afterSuccess,
  });
  const snooze = useMutation({
    mutationFn: ({ contactId, until }: { contactId: string; until: string }) => api.snoozeContact(contactId, until),
    onSuccess: afterSuccess,
  });
  const seeSoon = useMutation({
    mutationFn: ({ contactId, value }: { contactId: string; value: boolean }) => api.setSeeSoon(contactId, value),
    onSuccess: afterSuccess,
  });
  const frequency = useMutation({
    mutationFn: ({ contactId, value, unit }: { contactId: string; value: number; unit: ContactInput["frequencyUnit"] }) =>
      api.updateContact(contactId, { frequency_value: value, frequency_unit: unit }),
    onSuccess: afterSuccess,
  });
  const wave = useMutation({ mutationFn: (userId: string) => api.sendWave(userId) });

  return { save, bulkCreate, remove, seen, snooze, seeSoon, frequency, wave };
}
