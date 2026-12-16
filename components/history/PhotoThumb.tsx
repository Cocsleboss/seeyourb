"use client";

import { useSignedUrl } from "@/lib/data/queries";

export function PhotoThumb({ path, className }: { path: string; className?: string }) {
  const url = useSignedUrl(path);
  return url.data ? <img src={url.data} alt="" className={className} /> : <span className={`block animate-pulse bg-gray-200 dark:bg-gray-700 ${className ?? ""}`} />;
}
