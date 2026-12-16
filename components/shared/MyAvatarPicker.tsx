"use client";

import { Camera, Trash2 } from "lucide-react";
import { useRef, useState, type ChangeEvent } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { useSetMyAvatar } from "@/lib/data/queries";
import { errorMessage } from "@/lib/errors";
import { profileName } from "@/lib/domain/models";
import { t } from "@/lib/i18n";
import { useSession } from "@/lib/session";
import { useToast } from "@/components/ui/Toast";

export function MyAvatarPicker({ size = 76 }: { size?: number }) {
  const { profile, setProfile } = useSession();
  const setAvatar = useSetMyAvatar();
  const toast = useToast();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  if (!profile) return null;

  const save = async (bytes: Blob | null) => {
    setBusy(true);
    try {
      const updated = await setAvatar.mutateAsync({ bytes, oldPath: profile.avatarPath });
      setProfile(updated);
      toast.success(t(bytes ? "avatarUpdated" : "avatarRemoved"));
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  const choose = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (file) void save(file);
  };

  return (
    <div className="flex items-center gap-4">
      <span className="relative shrink-0">
        <Avatar name={profileName(profile)} userId={profile.id} size={size} />
        {busy && <span className="absolute inset-0 flex items-center justify-center rounded-full bg-black/50"><span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" /></span>}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap gap-2">
          <Button size="sm" variant="secondary" disabled={busy} onClick={() => input.current?.click()}>
            <Camera className="h-4 w-4" />{profile.avatarPath ? t("change") : t("photoAdd")}
          </Button>
          {profile.avatarPath && (
            <Button size="sm" variant="ghost" disabled={busy} onClick={() => void save(null)}>
              <Trash2 className="h-4 w-4" />{t("remove")}
            </Button>
          )}
        </span>
        <span className="mt-1 block text-xs text-gray-500 dark:text-gray-400">{t("avatarHint")}</span>
      </span>
      <input ref={input} type="file" accept="image/*" className="sr-only" aria-label={t("photoAdd")} onChange={choose} />
    </div>
  );
}
