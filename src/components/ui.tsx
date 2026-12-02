import { STATUS_META, type TicketStatus } from "../data";
import { cn } from "../utils/cn";

const ring =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 focus-visible:ring-offset-2 focus-visible:ring-offset-white";

export const btnPrimary = cn(
  "inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-brand px-4 text-sm font-semibold text-white shadow-sm shadow-emerald-900/10 transition-all duration-150 ease-out cursor-pointer",
  "hover:bg-brand-hover hover:shadow-md active:scale-[0.98] active:bg-emerald-700",
  "disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none disabled:hover:bg-brand disabled:active:scale-100",
  ring,
);

export const btnSecondary = cn(
  "inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition-all duration-150 ease-out cursor-pointer",
  "hover:border-slate-300 hover:bg-slate-50 active:scale-[0.98] active:bg-slate-100",
  "disabled:cursor-not-allowed disabled:opacity-50",
  ring,
);

export const btnGhost = cn(
  "inline-flex h-9 items-center justify-center gap-1.5 rounded-lg px-2.5 text-sm font-medium text-slate-600 transition-all duration-150 ease-out cursor-pointer",
  "hover:bg-slate-100 hover:text-slate-900 active:scale-[0.98] active:bg-slate-200",
  ring,
);

export const inputBase = cn(
  "w-full rounded-xl border border-slate-200 bg-white px-3.5 text-base text-slate-900 placeholder:text-slate-400 transition-all sm:text-sm",
  "hover:border-slate-300 focus:border-brand focus:shadow-[0_0_0_4px_rgba(16,185,129,0.12)] focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2",
  "disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500 disabled:hover:border-slate-200",
);

export const card = "rounded-2xl border border-slate-200 bg-white";

export function StatusBadge({ status, className }: { status: TicketStatus; className?: string }) {
  const meta = STATUS_META[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset",
        meta.className,
        className,
      )}
    >
      <span
        className={cn(
          "h-1.5 w-1.5 rounded-full",
          status === "in_progress" && "bg-emerald-500",
          status === "approval" && "bg-amber-500",
          status === "done" && "bg-slate-400",
        )}
      />
      {meta.label}
    </span>
  );
}

export function Field({
  label,
  hint,
  children,
  className,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("block", className)}>
      <span className="mb-1.5 flex items-center justify-between text-xs font-medium text-slate-600">
        {label}
        {hint && <span className="font-normal text-slate-400">{hint}</span>}
      </span>
      {children}
    </label>
  );
}
