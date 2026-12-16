"use client";

import { BookUser, CalendarHeart, ChevronLeft, ChevronRight, Clock3, UsersRound } from "lucide-react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { t } from "@/lib/i18n";

const pages = [
  { title: "welcome1Title", body: "welcome1Body", icon: UsersRound },
  { title: "welcome2Title", body: "welcome2Body", icon: Clock3 },
  { title: "welcome3Title", body: "welcome3Body", icon: CalendarHeart },
] as const;

export default function WelcomePage() {
  const router = useRouter();
  const [page, setPage] = useState(0);

  useEffect(() => {
    localStorage.setItem("seeu.welcome.seen", "1");
  }, []);

  const last = page === pages.length - 1;
  const leave = (path?: string) => router.push(path ?? "/");
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-[max(1rem,env(safe-area-inset-top))]">
      <div className="flex h-12 items-center justify-end">
        {!last && <Button variant="ghost" onClick={() => leave()}>{t("tutoSkip")}</Button>}
      </div>
      <section className="flex flex-1 flex-col items-center justify-center">
        <div className="w-full max-w-md space-y-8 text-center">
          <Card className="mx-auto grid aspect-[1.4] max-w-sm place-items-center overflow-hidden bg-gradient-to-br from-brand-50 to-violet-100 dark:from-gray-800 dark:to-violet-950">
            <div className="grid h-24 w-24 place-items-center rounded-full bg-white text-brand-600 shadow-lg dark:bg-gray-900 dark:text-brand-300">
              {(() => { const Icon = pages[page].icon; return <Icon className="h-12 w-12" />; })()}
            </div>
          </Card>
          <div className="space-y-3">
            <h1 className="text-2xl font-extrabold leading-tight text-gray-900 dark:text-gray-100">{t(pages[page].title)}</h1>
            <p className="text-base leading-relaxed text-gray-600 dark:text-gray-300">{t(pages[page].body)}</p>
          </div>
          {page === pages.length - 1 && (
            <Card className="text-left">
              <p className="font-semibold">{t("welcomeEventSample")}</p>
              <p className="mt-2 text-sm text-gray-500">{t("welcomeDueToday")}</p>
            </Card>
          )}
        </div>
      </section>
      <div className="flex items-center justify-center gap-2 py-4" aria-label={`${page + 1} / ${pages.length}`}>
        {pages.map((item, index) => <button key={item.title} type="button" aria-label={`${index + 1}`} onClick={() => setPage(index)} className={`h-2 rounded-full transition-all ${page === index ? "w-6 bg-brand-600" : "w-2 bg-gray-300 dark:bg-gray-700"}`} />)}
      </div>
      <div className="space-y-2">
        {last ? <>
          <p className="pb-1 text-center text-sm font-semibold text-gray-700 dark:text-gray-200">{t("welcome3Start")}</p>
          <Button full size="lg" onClick={() => leave("/contacts/import")}><BookUser className="h-5 w-5" />{t("welcomeImport")}</Button>
          <Button full variant="secondary" onClick={() => leave("/contacts/new")}><UsersRound className="h-5 w-5" />{t("welcomeAddByHand")}</Button>
          <Button full variant="ghost" onClick={() => leave()}>{t("tutoLater")}</Button>
        </> : <div className="flex gap-2">
          <Button variant="secondary" disabled={page === 0} onClick={() => setPage((value) => Math.max(0, value - 1))}><ChevronLeft className="h-4 w-4" />{t("back")}</Button>
          <Button full size="lg" onClick={() => setPage((value) => Math.min(pages.length - 1, value + 1))}>{t("tutoNext")}<ChevronRight className="h-4 w-4" /></Button>
        </div>}
      </div>
    </main>
  );
}
