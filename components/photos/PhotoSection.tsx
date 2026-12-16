"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Flag, Images, Plus, Trash2, X } from "lucide-react";
import { Avatar, Button, ConfirmSheet, ErrorCard, ListSkeleton, SectionTitle, Sheet, useToast } from "@/components/ui";
import { ReportSheet } from "@/components/events/Moderation";
import { useAddPhoto, useContactPhotos, useDeletePhoto, useFriends, useParticipants, useProfile, useRdv, useSharedRdvPhotos, useSignedUrl } from "@/lib/data/queries";
import { photoPreviewPath, rdvIsOrganizer, rdvIsShared, rdvVisibility, type Photo } from "@/lib/domain/models";
import { errorMessage } from "@/lib/errors";
import { t } from "@/lib/i18n";

export function PhotoSection({ contactId, rdvId, canAdd }: { contactId?: string; rdvId?: string; canAdd: boolean }) {
  const toast = useToast();
  const contactQuery = useContactPhotos(contactId ?? "");
  const rdvQuery = useRdv(rdvId ?? null);
  const sharedQuery = useSharedRdvPhotos(rdvId ?? "");
  const friends = useFriends();
  const participants = useParticipants(rdvQuery.data?.eventId ?? "");
  const profile = useProfile();
  const addPhoto = useAddPhoto();
  const deletePhotoMutation = useDeletePhoto();
  const input = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [report, setReport] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [photoPickerOpen, setPhotoPickerOpen] = useState(false);
  const [cameraCapture, setCameraCapture] = useState(false);
  const [removedIds, setRemovedIds] = useState<string[]>([]);
  const photos = useMemo(() => {
    const own = contactId ? contactQuery.data ?? [] : rdvQuery.data?.photos ?? [];
    const combined = [...own, ...(!contactId ? sharedQuery.data ?? [] : [])];
    return [...new Map(combined.filter((photo) => !removedIds.includes(photo.id)).map((photo) => [photo.id, photo])).values()].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }, [contactId, contactQuery.data, rdvQuery.data, sharedQuery.data, removedIds]);
  const loading = contactId ? contactQuery.isLoading : rdvQuery.isLoading || sharedQuery.isLoading;
  const error = contactId ? contactQuery.error : rdvQuery.error ?? sharedQuery.error;

  const add = async (files: FileList | null) => {
    if (!files?.length) return;
    const chosen = Array.from(files);
    setUploading(chosen.length);
    for (const file of chosen) {
      try {
        await addPhoto.mutateAsync({ raw: file, contactId: contactId ?? null, rdvId: rdvId ?? null });
      } catch (reason) {
        const denied = reason instanceof DOMException && ["NotAllowedError", "SecurityError"].includes(reason.name);
        toast.error(denied ? t("photoAccessDenied") : errorMessage(reason));
      } finally {
        setUploading((count) => count - 1);
      }
    }
  };
  const deletePhoto = async () => {
    if (selected === null) return;
    try {
      const deleted = photos[selected];
      await deletePhotoMutation.mutateAsync(deleted);
      setRemovedIds((ids) => [...ids, deleted.id]);
      setSelected((index) => {
        if (index === null || photos.length <= 1) return null;
        return Math.min(index, photos.length - 2);
      });
      setDeleteConfirmOpen(false);
      toast.success(t("photoDeleted"));
    } catch (reason) {
      toast.error(errorMessage(reason));
    }
  };

  const active = selected === null ? null : photos[selected] ?? null;
  useEffect(() => {
    if (selected === null || deleteConfirmOpen || report) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelected(null);
      if (event.key === "ArrowLeft") setSelected((index) => Math.max(0, (index ?? 0) - 1));
      if (event.key === "ArrowRight") setSelected((index) => Math.min(photos.length - 1, (index ?? 0) + 1));
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selected, photos.length, deleteConfirmOpen, report]);
  const shared = Boolean(rdvId && rdvQuery.data && rdvIsShared(rdvQuery.data));
  const publicMember = Boolean(rdvQuery.data && rdvVisibility(rdvQuery.data) === "public" && !rdvIsOrganizer(rdvQuery.data));
  const emptyText = contactId ? t("photoEmpty") : publicMember ? t("photosEmptyPublicMember") : shared ? t("photosEmptyShared") : t("photosEmptyPrivate");
  const signedBy = (photo: Photo) => photo.userId === profile.data?.id;
  const authorName = (photo: Photo) => photo.userId === profile.data?.id
    ? profile.data.displayName ?? profile.data.username ?? t("you")
    : friends.data?.find((friend) => friend.userId === photo.userId)?.displayName
      ?? participants.data?.find((person) => person.userId === photo.userId)?.name
      ?? t("seeuFriend");

  return (
    <section className="mt-6">
      <SectionTitle action={canAdd ? <Button size="sm" variant="ghost" disabled={uploading > 0} onClick={() => setPhotoPickerOpen(true)}><Plus className="h-4 w-4" />{t("add")}</Button> : undefined}>
        {shared ? t("sharedPhotos") : t("photos")}
      </SectionTitle>
      <input
        ref={input}
        type="file"
        accept="image/*"
        multiple={!cameraCapture}
        capture={cameraCapture ? "environment" : undefined}
        className="sr-only"
        onChange={(event) => {
          void add(event.target.files);
          event.currentTarget.value = "";
        }}
      />
      {loading ? <ListSkeleton rows={1} /> : error ? <ErrorCard error={error} onRetry={() => void (contactId ? contactQuery.refetch() : Promise.all([rdvQuery.refetch(), sharedQuery.refetch()]))} /> : photos.length === 0 && uploading === 0 ? (
        <p className="text-sm text-gray-500">{emptyText}</p>
      ) : (
        <div className="grid grid-cols-3 gap-1.5">
          {Array.from({ length: uploading }, (_, index) => <div key={`upload-${index}`} className="aspect-square animate-pulse rounded-xl bg-gray-200 dark:bg-gray-800" />)}
          {photos.map((photo, index) => <button key={photo.id} type="button" aria-label={`${t("photos")} ${(index + 1).toString()}`} onClick={() => setSelected(index)} className="relative aspect-square overflow-hidden rounded-xl bg-gray-100 dark:bg-gray-800">
            <PhotoImage photo={photo} />
            <span className="absolute bottom-1 right-1"><Avatar name={authorName(photo)} userId={photo.userId} size={22} /></span>
          </button>)}
        </div>
      )}
      {active && <div role="dialog" aria-modal="true" aria-label={t("photos")} className="fixed inset-0 z-[70] flex flex-col bg-black text-white">
        <header className="flex items-center justify-between p-2 pt-[max(0.5rem,env(safe-area-inset-top))]">
          <Button variant="ghost" aria-label={t("close")} className="text-white" onClick={() => setSelected(null)}><X className="h-6 w-6" /></Button>
          <span className="text-sm text-white/80">{(selected ?? 0) + 1} / {photos.length}</span>
          {signedBy(active) ? <Button variant="ghost" aria-label={t("delete")} className="text-white" onClick={() => setDeleteConfirmOpen(true)}><Trash2 className="h-5 w-5" /></Button> : <Button variant="ghost" aria-label={t("reportPhoto")} className="text-white" onClick={() => setReport(true)}><Flag className="h-5 w-5" /></Button>}
        </header>
        <div className="relative flex min-h-0 flex-1 items-center justify-center" onTouchStart={(event) => { (event.currentTarget as HTMLDivElement).dataset.touchX = String(event.touches[0]?.clientX ?? 0); }} onTouchEnd={(event) => {
          const start = Number((event.currentTarget as HTMLDivElement).dataset.touchX ?? 0);
          const delta = (event.changedTouches[0]?.clientX ?? start) - start;
          if (Math.abs(delta) > 60) setSelected((index) => Math.max(0, Math.min(photos.length - 1, (index ?? 0) + (delta < 0 ? 1 : -1))));
        }}>
          <PhotoImage photo={active} full />
          {selected !== null && selected > 0 && <button type="button" aria-label={t("webPrevPhoto")} onClick={() => setSelected(selected - 1)} className="absolute left-2 rounded-full bg-white/10 p-2"><ChevronLeft /></button>}
          {selected !== null && selected < photos.length - 1 && <button type="button" aria-label={t("webNextPhoto")} onClick={() => setSelected(selected + 1)} className="absolute right-2 rounded-full bg-white/10 p-2"><ChevronRight /></button>}
        </div>
        <div className="p-3 pb-[max(1rem,env(safe-area-inset-bottom))] text-center text-sm text-white/80"><Images className="mr-1 inline h-4 w-4" />{active.caption ?? authorName(active)}</div>
        <ConfirmSheet open={deleteConfirmOpen} onClose={() => setDeleteConfirmOpen(false)} onConfirm={deletePhoto} title={t("photoDeleteTitle")} message={t("irreversible")} confirmLabel={t("delete")} danger />
        <ReportSheet open={report} onClose={() => setReport(false)} photoId={active.id} userId={active.userId} />
      </div>}
      <Sheet open={photoPickerOpen} onClose={() => setPhotoPickerOpen(false)} title={t("photoAdd")}>
        <div className="space-y-2">
          <Button
            full
            variant="secondary"
            onClick={() => {
              setCameraCapture(true);
              setPhotoPickerOpen(false);
              window.setTimeout(() => input.current?.click(), 0);
            }}
          >
            <Plus className="h-4 w-4" />{t("photoTake")}
          </Button>
          <Button
            full
            variant="secondary"
            onClick={() => {
              setCameraCapture(false);
              setPhotoPickerOpen(false);
              window.setTimeout(() => input.current?.click(), 0);
            }}
          >
            <Images className="h-4 w-4" />{t("photoGallery")}
          </Button>
        </div>
      </Sheet>
    </section>
  );
}

function PhotoImage({ photo, full = false }: { photo: Photo; full?: boolean }) {
  const url = useSignedUrl(full ? photo.storagePath : photoPreviewPath(photo));
  if (!url.data) return <span className={`block ${full ? "h-32 w-32 animate-pulse rounded-xl bg-white/10" : "h-full w-full animate-pulse bg-gray-200 dark:bg-gray-700"}`} />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={url.data} alt={photo.caption ?? t("photos")} className={full ? "max-h-full max-w-full object-contain" : "h-full w-full object-cover"} />;
}
