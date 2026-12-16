import { SeeULogo } from "@/components/ui/Logo";
import { Spinner } from "@/components/ui/Spinner";

export function Splash() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6">
      <SeeULogo size={72} />
      <Spinner className="h-6 w-6" />
    </main>
  );
}
