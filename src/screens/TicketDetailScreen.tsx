import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Check, CheckCircle2, Clock, MessageSquare, Send, User } from "lucide-react";
import type { FeedItem, Ticket } from "../data";
import { StatusBadge, btnPrimary, card } from "../components/ui";
import { cn } from "../utils/cn";

interface TicketDetailScreenProps {
  ticket: Ticket;
  onBack: () => void;
  onSendComment: (text: string) => void;
}

type StepState = "done" | "active" | "todo";

const ROLE_LABEL: Record<FeedItem["role"], string> = {
  employee: "Вы",
  engineer: "Исполнитель",
  manager: "Руководитель",
  system: "Система",
};

const initials = (name: string) =>
  name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

function StepCircle({ state, index, selected }: { state: StepState; index: number; selected: boolean }) {
  return (
    <span className="relative flex h-8 w-8 shrink-0 items-center justify-center">
      {state === "active" && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal-400/60" />}
      <span
        className={cn(
          "relative flex h-8 w-8 items-center justify-center rounded-full transition-all group-active:scale-90",
          state === "done" && "bg-brand text-white",
          state === "active" && "bg-teal-500 text-white ring-4 ring-teal-100",
          state === "todo" && "border-2 border-slate-200 bg-white text-xs font-semibold text-slate-400 group-hover:border-slate-300",
          selected && state === "done" && "ring-4 ring-emerald-100",
          selected && state === "todo" && "ring-4 ring-slate-100",
        )}
      >
        {state === "done" && <Check size={16} strokeWidth={3} />}
        {state === "active" && <span className="h-2.5 w-2.5 rounded-full bg-white" />}
        {state === "todo" && index + 1}
      </span>
    </span>
  );
}

export default function TicketDetailScreen({ ticket, onBack, onSendComment }: TicketDetailScreenProps) {
  const [selected, setSelected] = useState(Math.min(ticket.currentStep, 3));
  const [draft, setDraft] = useState("");
  const feedRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = feedRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [ticket.feed.length]);

  const stateOf = (i: number): StepState => (ticket.currentStep > i ? "done" : ticket.currentStep === i ? "active" : "todo");

  const step = ticket.steps[selected];
  const stepState = stateOf(selected);

  const send = () => {
    const text = draft.trim();
    if (!text) return;
    onSendComment(text);
    setDraft("");
  };

  const info: [string, string][] = [
    ["Категория", ticket.category],
    ["Приоритет", ticket.priority],
    ["Создана", ticket.created],
    ["Срок (SLA)", ticket.sla],
  ];

  return (
    <div className="space-y-5">
      <button
        type="button"
        onClick={onBack}
        className="-ml-2 inline-flex h-10 items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium text-slate-600 transition-all hover:bg-slate-100 hover:text-slate-900 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 sm:h-9"
      >
        <ArrowLeft size={16} />
        Назад к списку заявок
      </button>

      {/* Заголовок */}
      <div className="flex flex-col-reverse items-start gap-3 sm:flex-row sm:justify-between">
        <div className="min-w-0">
          <p className="font-mono text-xs font-medium text-slate-400">#{ticket.id}</p>
          <h1 className="mt-1 break-words text-xl font-semibold leading-snug tracking-tight text-slate-900 sm:text-2xl">{ticket.title}</h1>
          <p className="mt-1.5 flex items-start gap-1.5 text-sm text-slate-500">
            <Clock size={14} className="mt-[3px] shrink-0 text-slate-400" />
            <span className="min-w-0">
              Создана {ticket.created.toLowerCase()} · обновлена {ticket.updated}
            </span>
          </p>
        </div>
        <StatusBadge status={ticket.status} className="px-3 py-1.5 text-sm sm:mt-1" />
      </div>

      {/* Степпер */}
      <section className={cn(card, "p-4 sm:p-6")} aria-label="Этапы заявки">
        {/* Вертикальный — смартфоны */}
        <ol className="sm:hidden">
          {ticket.steps.map((s, i) => {
            const st = stateOf(i);
            const isLast = i === ticket.steps.length - 1;
            return (
              <li key={s.title} className="relative">
                {!isLast && (
                  <span
                    className={cn(
                      "absolute left-[15px] top-9 h-[calc(100%-1.5rem)] w-0.5 rounded-full",
                      st === "done" ? "bg-brand" : st === "active" ? "bg-gradient-to-b from-teal-400 to-slate-200" : "bg-slate-200",
                    )}
                  />
                )}
                <button
                  type="button"
                  onClick={() => setSelected(i)}
                  aria-current={st === "active" ? "step" : undefined}
                  aria-label={`Этап ${i + 1}: ${s.title}`}
                  className="group relative z-10 flex w-full items-start gap-3 rounded-xl pb-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
                >
                  <StepCircle state={st} index={i} selected={selected === i} />
                  <span className="min-w-0 flex-1 pt-1">
                    <span className={cn("block text-sm font-semibold leading-snug", st === "todo" ? "text-slate-400" : "text-slate-900")}>{s.title}</span>
                    <span className={cn("mt-0.5 block text-xs leading-snug", st === "active" ? "font-medium text-teal-700" : "text-slate-500")}>
                      {s.note}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>

        {/* Горизонтальный — планшеты и десктоп */}
        <ol className="hidden sm:flex">
          {ticket.steps.map((s, i) => {
            const st = stateOf(i);
            const isLast = i === ticket.steps.length - 1;
            return (
              <li key={s.title} className="relative flex min-w-0 flex-1 flex-col items-center">
                {!isLast && (
                  <span
                    className={cn(
                      "absolute left-1/2 top-[15px] h-0.5 w-full rounded-full",
                      st === "done" ? "bg-brand" : st === "active" ? "bg-gradient-to-r from-teal-400 to-slate-200" : "bg-slate-200",
                    )}
                  />
                )}
                <button
                  type="button"
                  onClick={() => setSelected(i)}
                  aria-current={st === "active" ? "step" : undefined}
                  aria-label={`Этап ${i + 1}: ${s.title}`}
                  className="group relative z-10 flex w-full flex-col items-center rounded-xl px-1 pb-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
                >
                  <StepCircle state={st} index={i} selected={selected === i} />
                  <span className={cn("mt-3 text-center text-[13px] font-semibold leading-snug", st === "todo" ? "text-slate-400" : "text-slate-900")}>
                    {s.title}
                  </span>
                  <span className={cn("mt-1 px-1 text-center text-xs leading-snug", st === "active" ? "font-medium text-teal-700" : "text-slate-500")}>
                    {s.note}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>

        {/* Детали выбранного шага */}
        <div key={`${ticket.id}-${selected}`} className="mt-4 flex animate-fade-up items-start gap-3 rounded-xl bg-slate-50 px-4 py-3.5 sm:mt-5">
          <span className={cn("mt-0.5 shrink-0", stepState === "done" ? "text-brand" : stepState === "active" ? "text-teal-500" : "text-slate-400")}>
            {stepState === "done" ? <CheckCircle2 size={16} /> : <Clock size={16} />}
          </span>
          <div className="min-w-0 flex-1 text-sm">
            <p className="font-medium text-slate-900">
              Этап {selected + 1}. {step.title}
              <span
                className={cn(
                  "ml-2 whitespace-nowrap rounded-full px-2 py-0.5 align-middle text-[11px] font-medium",
                  stepState === "done" && "bg-emerald-50 text-emerald-700",
                  stepState === "active" && "bg-teal-50 text-teal-700",
                  stepState === "todo" && "bg-slate-200/70 text-slate-500",
                )}
              >
                {stepState === "done" ? "Завершён" : stepState === "active" ? "В процессе" : "Ожидает"}
              </span>
            </p>
            <p className="mt-1 leading-relaxed text-slate-600">{step.description}</p>
            <p className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
              <User size={14} className="shrink-0 text-slate-400" />
              Ответственный: <span className="font-medium text-slate-700">{step.owner}</span>
            </p>
          </div>
        </div>
      </section>

      <div className="grid gap-5 @2xl:grid-cols-[minmax(0,1fr)_240px]">
        {/* Детали заявки: на узких экранах — над чатом, на широких — справа */}
        <aside className={cn(card, "order-first p-4 @2xl:order-last @2xl:p-5")}>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">Исполнитель</p>
          <div className="mt-3 flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sky-100 text-xs font-semibold text-sky-700">
              {initials(ticket.assignee)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-slate-900">{ticket.assignee}</p>
              <p className="truncate text-xs text-slate-500">{ticket.assigneeRole || "Служба ИТ-поддержки"}</p>
            </div>
          </div>
          <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-slate-100 pt-4 @2xl:grid-cols-1">
            {info.map(([k, v]) => (
              <div key={k} className="min-w-0">
                <dt className="text-[11px] text-slate-400">{k}</dt>
                <dd className="break-words text-[13px] font-medium text-slate-800">{v}</dd>
              </div>
            ))}
          </dl>
        </aside>

        {/* Активность и чат */}
        <section className={cn(card, "flex min-w-0 flex-col")} aria-label="Активность и комментарии">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-4 sm:px-5">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <MessageSquare size={16} className="text-slate-400" />
              Активность и комментарии
            </h2>
            <span className="text-xs text-slate-400">{ticket.feed.length} событий</span>
          </div>

          <div ref={feedRef} className="scroll-thin max-h-[420px] space-y-4 overflow-y-auto px-4 py-5 sm:px-5">
            {ticket.feed.map((f) =>
              f.kind === "event" ? (
                <div key={f.id} className="flex animate-fade-up items-start gap-3 text-xs text-slate-500">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                    <CheckCircle2 size={14} />
                  </span>
                  <span className="min-w-0 flex-1 pt-1 sm:flex sm:items-start sm:justify-between sm:gap-3">
                    <span className="block break-words">{f.text}</span>
                    <span className="mt-0.5 block shrink-0 text-slate-400 sm:mt-0">{f.time}</span>
                  </span>
                </div>
              ) : (
                <div key={f.id} className="flex animate-fade-up gap-3">
                  <span
                    className={cn(
                      "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold",
                      f.role === "employee" && "bg-gradient-to-br from-emerald-400 to-brand text-white",
                      f.role === "engineer" && "bg-sky-100 text-sky-700",
                      f.role === "manager" && "bg-violet-100 text-violet-700",
                    )}
                  >
                    {initials(f.author)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline gap-x-2">
                      <span className="text-[13px] font-semibold text-slate-900">{f.author}</span>
                      <span className="text-[11px] font-medium text-slate-400">{ROLE_LABEL[f.role]}</span>
                      <span className="text-[11px] text-slate-400">{f.time}</span>
                    </div>
                    <p
                      className={cn(
                        "mt-1 break-words rounded-2xl rounded-tl-md px-3.5 py-2.5 text-[13px] leading-relaxed text-slate-700",
                        f.role === "employee" ? "bg-emerald-50 text-emerald-950" : "border border-slate-200 bg-slate-50",
                      )}
                    >
                      {f.text}
                    </p>
                  </div>
                </div>
              ),
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
            className="flex items-center gap-2 border-t border-slate-100 p-3"
          >
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Написать комментарий исполнителю…"
              aria-label="Комментарий к заявке"
              className="h-11 min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3.5 text-base text-slate-900 placeholder:text-slate-400 transition-all hover:border-slate-300 focus:border-brand focus:shadow-[0_0_0_4px_rgba(16,185,129,0.12)] focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 sm:h-10 sm:text-sm"
            />
            <button type="submit" disabled={!draft.trim()} aria-label="Отправить комментарий" className={cn(btnPrimary, "h-11 shrink-0 px-3.5 sm:h-10 sm:px-4")}>
              <Send size={16} />
              <span className="hidden sm:inline">Отправить</span>
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
