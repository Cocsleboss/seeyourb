"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { Bell, BellOff, MoreHorizontal, Send } from "lucide-react";
import { Button, Card, ConfirmSheet, ErrorCard, IconButton, ListSkeleton, SectionTitle, Sheet, Textarea, useToast } from "@/components/ui";
import { ReportSheet } from "@/components/events/Moderation";
import { api } from "@/lib/data/api";
import { dataKeys, refreshEventData, useContacts, useMutes, useParticipants, useProfile } from "@/lib/data/queries";
import { parseChatMessage, type ChatMessage, type Rendezvous } from "@/lib/domain/models";
import { formatTime, relativeDayLabel } from "@/lib/domain/dates";
import { profileName } from "@/lib/domain/people";
import { errorMessage } from "@/lib/errors";
import { t } from "@/lib/i18n";

const pageSize = 20;

export function EventChat({ rdv, canPost }: { rdv: Rendezvous; canPost: boolean }) {
  const eventId = rdv.eventId!;
  const router = useRouter();
  const client = useQueryClient();
  const toast = useToast();
  const profile = useProfile();
  const people = useParticipants(eventId);
  const contacts = useContacts();
  const mutes = useMutes();
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [report, setReport] = useState<ChatMessage | null>(null);
  const [remove, setRemove] = useState<ChatMessage | null>(null);
  const [actionsFor, setActionsFor] = useState<ChatMessage | null>(null);
  const [block, setBlock] = useState<ChatMessage | null>(null);
  const messagesQuery = useInfiniteQuery({
    queryKey: dataKeys.messages(eventId),
    initialPageParam: undefined as Date | undefined,
    queryFn: ({ pageParam }) => api.listMessages(eventId, pageParam, pageSize),
    getNextPageParam: (lastPage) => lastPage.length === pageSize ? lastPage[lastPage.length - 1]?.createdAt : undefined,
    staleTime: 10_000,
  });
  const messages = useMemo(() => {
    const all = messagesQuery.data?.pages.flat() ?? [];
    return [...new Map(all.map((message) => [message.id, message])).values()].sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  }, [messagesQuery.data]);
  const publicEvent = rdv.event?.visibility === "public";
  const title = t(publicEvent ? "announcements" : "chat");
  const refetchRef = useRef(messagesQuery.refetch);
  refetchRef.current = messagesQuery.refetch;
  const profileRef = useRef(profile.data);
  profileRef.current = profile.data;

  useEffect(() => {
    void api.markChatRead(rdv.id).catch(() => undefined);
    const stop = api.watchMessages(eventId, (row) => {
      try {
        const parsed = parseChatMessage(row);
        const currentProfile = profileRef.current;
        const participantList = client.getQueryData<Awaited<ReturnType<typeof api.listParticipants>>>(dataKeys.participants(eventId)) ?? [];
        const authorName = parsed.userId === currentProfile?.id
          ? currentProfile ? profileName(currentProfile) : null
          : participantList.find((person) => person.userId === parsed.userId)?.name ?? null;
        if (!authorName) {
          void refetchRef.current();
          return;
        }
        const message = { ...parsed, authorName };
        client.setQueryData(dataKeys.messages(eventId), (old: typeof messagesQuery.data) => {
          if (!old) return old;
          if (old.pages.some((page) => page.some((item) => item.id === message.id))) return old;
          return { ...old, pages: [[message, ...(old.pages[0] ?? [])], ...old.pages.slice(1)] };
        });
      } catch {
        void refetchRef.current();
      }
    }, (id) => {
      client.setQueryData(dataKeys.messages(eventId), (old: typeof messagesQuery.data) => old
        ? { ...old, pages: old.pages.map((page) => page.filter((message) => message.id !== id)) }
        : old);
    });
    return () => {
      stop();
      void api.markChatRead(rdv.id).catch(() => undefined);
    };
  }, [client, eventId, rdv.id]);

  const send = async () => {
    const body = text.trim();
    if (!body || sending) return;
    setSending(true);
    try {
      await api.sendMessage(eventId, body);
      setText("");
      await messagesQuery.refetch();
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setSending(false);
    }
  };
  const deleteMessage = async () => {
    if (!remove) return;
    try {
      await api.deleteMessage(remove.id);
      await refreshEventData(client);
      setRemove(null);
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };
  const toggleMute = async () => {
    if (!actionsFor) return;
    const message = actionsFor;
    const muted = mutes.data?.some((entry) => entry.targetUser === message.userId) ?? false;
    try {
      if (muted) await api.unmuteUser(message.userId);
      else await api.muteUser(message.userId);
      await refreshEventData(client);
      toast.success(t(muted ? "personUnmuted" : "personMuted", { name: message.authorName }));
      setActionsFor(null);
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };
  const blockPerson = async () => {
    if (!block) return;
    try {
      const contact = contacts.data?.find((item) => item.linkedUserId === block.userId);
      if (contact) await api.deleteContact(contact);
      await api.blockUser(block.userId);
      await refreshEventData(client);
      router.replace("/");
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  return (
    <section className="mt-6">
      <SectionTitle>{title}</SectionTitle>
      <Card className="p-3">
        {messagesQuery.isLoading ? <ListSkeleton rows={2} /> : messagesQuery.error && messages.length === 0 ? <ErrorCard error={messagesQuery.error} onRetry={() => void messagesQuery.refetch()} /> : messages.length === 0 ? (
          <p className="py-2 text-sm text-gray-500">{t(publicEvent ? canPost ? "announceEmptyOrganizer" : "announceEmpty" : "chatEmpty")}</p>
        ) : (
          <div className="max-h-64 space-y-2 overflow-y-auto">
            {messagesQuery.hasNextPage && <div className="text-center"><Button size="sm" variant="ghost" loading={messagesQuery.isFetchingNextPage} onClick={() => void messagesQuery.fetchNextPage()}>{t("earlierMessages")}</Button></div>}
            {messages.map((message, index) => {
              const mine = message.userId === profile.data?.id;
              const previous = messages[index - 1];
              const newDay = !previous || previous.createdAt.toDateString() !== message.createdAt.toDateString();
              return <div key={message.id}>
                {newDay && <p className="py-2 text-center text-xs font-medium text-gray-500">{relativeDayLabel(message.createdAt)}</p>}
                <div className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[82%] rounded-2xl px-3 py-2 ${mine ? "bg-brand-600 text-white" : publicEvent ? "bg-brand-50 text-gray-900 dark:bg-brand-950 dark:text-gray-100" : "bg-gray-100 text-gray-900 dark:bg-gray-800 dark:text-gray-100"}`}>
                    {!mine && previous?.userId !== message.userId && <p className="text-xs font-bold text-brand-700 dark:text-brand-300">{message.authorName}</p>}
                    <p className="whitespace-pre-wrap break-words text-[15px] leading-relaxed">{message.body}</p>
                    <div className="mt-1 flex items-center justify-end gap-2 text-[11px] opacity-70"><span>{formatTime(message.createdAt)}</span>
                      <button type="button" aria-label={mine ? t("deleteMessage") : t("moreActions")} onClick={() => mine ? setRemove(message) : setActionsFor(message)}><MoreHorizontal className="h-4 w-4" /></button>
                    </div>
                  </div>
                </div>
              </div>;
            })}
          </div>
        )}
        {canPost ? <div className="mt-3 flex items-end gap-2">
          <Textarea rows={1} maxLength={2000} value={text} onChange={(event) => setText(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); void send(); } }} placeholder={t(publicEvent ? "announceHint" : "messageHint")} className="max-h-32 min-h-11 resize-y rounded-3xl" />
          <IconButton label={t("send")} disabled={sending || !text.trim()} onClick={() => void send()} className="bg-brand-600 text-white hover:bg-brand-700"><Send className="h-5 w-5" /></IconButton>
        </div> : <p className="mt-3 text-xs text-gray-500">{t(publicEvent ? "announceReadOnly" : "chatJoinToPost")}</p>}
      </Card>
      <ConfirmSheet open={remove !== null} onClose={() => setRemove(null)} onConfirm={deleteMessage} title={t("deleteMessage")} confirmLabel={t("delete")} danger />
      {report && <ReportSheet open onClose={() => setReport(null)} messageId={report.id} userId={report.userId} />}
      <Sheet open={actionsFor !== null} onClose={() => setActionsFor(null)} title={actionsFor?.authorName ?? t("moreActions")}>
        {actionsFor && <div className="space-y-2">
          <Button full variant="secondary" onClick={() => { setReport(actionsFor); setActionsFor(null); }}><MoreHorizontal className="h-4 w-4" />{t("reportMessage")}</Button>
          <Button full variant="secondary" onClick={() => void toggleMute()}>{mutes.data?.some((entry) => entry.targetUser === actionsFor.userId) ? <Bell className="h-4 w-4" /> : <BellOff className="h-4 w-4" />}{t(mutes.data?.some((entry) => entry.targetUser === actionsFor.userId) ? "unmutePerson" : "mutePerson", { name: actionsFor.authorName })}</Button>
          <Button full variant="danger" onClick={() => { setBlock(actionsFor); setActionsFor(null); }}>{t("blockName", { name: actionsFor.authorName })}</Button>
        </div>}
      </Sheet>
      <ConfirmSheet open={block !== null} onClose={() => setBlock(null)} onConfirm={blockPerson} title={t("blockTitle", { name: block?.authorName ?? "" })} message={[t("blockMessage"), ...(contacts.data?.find((item) => item.linkedUserId === block?.userId) ? [t("blockContactDeleted", { name: contacts.data.find((item) => item.linkedUserId === block?.userId)!.name })] : [])].join("\n\n")} confirmLabel={t("block")} danger />
    </section>
  );
}
