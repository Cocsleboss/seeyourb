"use client";

import { Avatar } from "@/components/ui/Avatar";
import type { Profile, UserProfile } from "@/lib/domain/models";
import { profileName } from "@/lib/domain/models";

export function UserAvatar({ profile, size = 44, className = "" }: { profile: Profile | UserProfile; size?: number; className?: string }) {
  const id = "userId" in profile ? profile.userId : profile.id;
  const name = "userId" in profile ? profile.displayName : profileName(profile);
  return <Avatar name={name} userId={id} size={size} className={className} />;
}
