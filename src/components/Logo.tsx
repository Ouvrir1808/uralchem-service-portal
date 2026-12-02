import { cn } from "../utils/cn";

/** Логотип «УРАЛХИМ · Сервис». На узких экранах бейдж «Сервис» скрывается. */
export default function Logo({ className, hideBadgeOnXs = true }: { className?: string; hideBadgeOnXs?: boolean }) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <span className="relative flex h-3 w-3 shrink-0 items-center justify-center">
        <span className="absolute h-full w-full rounded-full bg-brand/30" />
        <span className="relative h-2 w-2 rounded-full bg-brand" />
      </span>
      <span className="text-[15px] font-bold tracking-[0.12em] text-slate-900">УРАЛХИМ</span>
      <span
        className={cn(
          "rounded-md bg-emerald-50 px-1.5 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-600/15",
          hideBadgeOnXs && "hidden sm:inline-flex",
        )}
      >
        Сервис
      </span>
    </span>
  );
}
