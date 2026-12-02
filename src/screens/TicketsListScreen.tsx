import { useMemo, useState } from "react";
import { CalendarDays, Check, CheckCircle2, ChevronDown, ChevronRight, Clock, Inbox, LayoutGrid, Plus, Search, SearchX, TriangleAlert, User, X } from "lucide-react";
import { TICKET_TABS, assigneeLabel, ticketMatchesFilter, type NavTarget, type Ticket, type TicketsFilter } from "../data";
import { StatusBadge, btnPrimary, btnSecondary, card } from "../components/ui";
import { useClickOutside, useEsc } from "../hooks";
import { cn } from "../utils/cn";

interface TicketsListScreenProps {
  tickets: Ticket[];
  filter: TicketsFilter;
  onFilterChange: (f: TicketsFilter) => void;
  onOpenTicket: (t: Ticket) => void;
  onNavigate: (target: NavTarget) => void;
}

type DateRange = "all" | "today" | "week" | "month";

const DATE_OPTIONS: { id: DateRange; label: string; max: number }[] = [
  { id: "all", label: "За всё время", max: Infinity },
  { id: "today", label: "Сегодня", max: 0 },
  { id: "week", label: "Последние 7 дней", max: 7 },
  { id: "month", label: "Последние 30 дней", max: 30 },
];

/** Колонки таблицы на широком контейнере (≥ 672px). */
const GRID_COLS = "@2xl:grid-cols-[minmax(0,1fr)_100px_136px_136px_16px] @2xl:gap-x-3";

function plural(n: number) {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return `${n} активная`;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return `${n} активные`;
  return `${n} активных`;
}

export default function TicketsListScreen({ tickets, filter, onFilterChange, onOpenTicket, onNavigate }: TicketsListScreenProps) {
  const [query, setQuery] = useState("");
  const [range, setRange] = useState<DateRange>("all");
  const [dateOpen, setDateOpen] = useState(false);
  const [newOpen, setNewOpen] = useState(false);

  const dateRef = useClickOutside<HTMLDivElement>(dateOpen, () => setDateOpen(false));
  const newRef = useClickOutside<HTMLDivElement>(newOpen, () => setNewOpen(false));

  // Escape закрывает любое открытое модальное окно / выпадающий список
  useEsc(dateOpen, () => setDateOpen(false));
  useEsc(newOpen, () => setNewOpen(false));

  const activeCount = tickets.filter((t) => t.status !== "done").length;
  const maxAge = DATE_OPTIONS.find((o) => o.id === range)!.max;

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase().replace(/^#/, "");
    return tickets.filter(
      (t) =>
        ticketMatchesFilter(t, filter) &&
        t.ageDays <= maxAge &&
        (!q || `${t.id} ${t.title} ${t.category} ${t.assignee}`.toLowerCase().includes(q)),
    );
  }, [tickets, filter, maxAge, query]);

  const hasRefinements = query.trim() !== "" || range !== "all";
  const rangeLabel = DATE_OPTIONS.find((o) => o.id === range)!.label;

  return (
    <div className="space-y-5">
      {/* Шапка экрана */}
      <div>
        <nav aria-label="Хлебные крошки" className="flex items-center gap-1.5 text-sm text-slate-500">
          <button
            type="button"
            onClick={() => onNavigate({ screen: "dashboard" })}
            className="rounded-md px-1 py-0.5 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
          >
            Главная
          </button>
          <ChevronRight size={14} className="text-slate-300" />
          <span className="font-medium text-slate-900">Мои обращения</span>
        </nav>

        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h1 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">Мои обращения</h1>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-600/15">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              {plural(activeCount)}
            </span>
          </div>

          {/* + Подать обращение */}
          <div ref={newRef} className="relative">
            <button
              type="button"
              onClick={() => setNewOpen((v) => !v)}
              aria-haspopup="menu"
              aria-expanded={newOpen}
              className={cn(btnPrimary, "w-full sm:w-auto")}
            >
              <Plus size={16} />
              Подать обращение
              <ChevronDown size={16} className={cn("transition-transform", newOpen && "rotate-180")} />
            </button>
            {newOpen && (
              <div
                role="menu"
                className="absolute right-0 top-12 z-20 w-full animate-pop overflow-hidden rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl shadow-slate-900/5 sm:w-72"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => onNavigate({ screen: "incident" })}
                  className="group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-slate-50 focus-visible:bg-slate-50 focus-visible:outline-none"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                    <TriangleAlert size={16} />
                  </span>
                  <span>
                    <span className="block text-sm font-medium text-slate-900">Сообщить о сбое</span>
                    <span className="block text-xs text-slate-500">Что-то сломалось или не работает</span>
                  </span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => onNavigate({ screen: "catalog" })}
                  className="group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-slate-50 focus-visible:bg-slate-50 focus-visible:outline-none"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                    <LayoutGrid size={16} />
                  </span>
                  <span>
                    <span className="block text-sm font-medium text-slate-900">Заказать услугу</span>
                    <span className="block text-xs text-slate-500">Оборудование, доступы, лицензии</span>
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Табы со счётчиками */}
      <div role="tablist" aria-label="Статус обращений" className="scroll-thin -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <div className="flex min-w-max gap-1 border-b border-slate-200">
          {TICKET_TABS.map((tab) => {
            const count = tickets.filter((t) => ticketMatchesFilter(t, tab.id)).length;
            const selected = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => onFilterChange(tab.id)}
                className={cn(
                  "relative flex h-11 items-center gap-2 whitespace-nowrap rounded-t-xl px-3 text-sm font-medium transition-colors active:bg-slate-100",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-500 focus-visible:ring-offset-2",
                  selected ? "text-emerald-700" : "text-slate-500 hover:bg-slate-50 hover:text-slate-900",
                )}
              >
                {tab.label}
                <span
                  className={cn(
                    "min-w-5 rounded-full px-1.5 py-0.5 text-center text-[11px] font-semibold leading-none",
                    selected ? "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/15" : "bg-slate-100 text-slate-500",
                  )}
                >
                  {count}
                </span>
                <span
                  className={cn(
                    "absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-brand transition-all",
                    selected ? "opacity-100" : "scale-x-0 opacity-0",
                  )}
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* Поиск + фильтр по дате */}
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative min-w-0 flex-1">
          <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Поиск по номеру или теме заявки"
            aria-label="Поиск по номеру или теме заявки"
            className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-10 text-base text-slate-900 placeholder:text-slate-400 transition-all hover:border-slate-300 focus:border-brand focus:shadow-[0_0_0_4px_rgba(16,185,129,0.12)] focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 sm:h-10 sm:text-sm"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Очистить поиск"
              className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <div ref={dateRef} className="relative">
          <button
            type="button"
            onClick={() => setDateOpen((v) => !v)}
            aria-haspopup="listbox"
            aria-expanded={dateOpen}
            className={cn(
              btnSecondary,
              "h-11 w-full justify-between sm:h-10 sm:w-auto sm:justify-center",
              range !== "all" && "border-emerald-300 bg-emerald-50/60 text-emerald-800 hover:bg-emerald-50",
            )}
          >
            <span className="flex items-center gap-2">
              <CalendarDays size={16} className={range !== "all" ? "text-emerald-600" : "text-slate-500"} />
              {range === "all" ? "Дата" : rangeLabel}
            </span>
            <ChevronDown size={16} className={cn("text-slate-400 transition-transform", dateOpen && "rotate-180")} />
          </button>
          {dateOpen && (
            <ul
              role="listbox"
              className="absolute right-0 top-12 z-20 w-full animate-pop overflow-hidden rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl shadow-slate-900/5 sm:w-56"
            >
              {DATE_OPTIONS.map((o) => (
                <li key={o.id}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={range === o.id}
                    onClick={() => {
                      setRange(o.id);
                      setDateOpen(false);
                    }}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm text-slate-700 transition-colors hover:bg-slate-50 focus-visible:bg-slate-50 focus-visible:outline-none"
                  >
                    {o.label}
                    {range === o.id && <Check size={16} className="text-brand" />}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Реестр */}
      <section className={cn(card, "overflow-hidden")} aria-label="Реестр обращений">
        {/* Заголовок таблицы (широкий контейнер) */}
        <div
          className={cn(
            "hidden items-center border-b border-slate-100 bg-slate-50/70 px-6 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400 @2xl:grid",
            GRID_COLS,
          )}
        >
          <span>Обращение</span>
          <span>Дата</span>
          <span>Исполнитель</span>
          <span>Статус</span>
          <span aria-hidden="true" />
        </div>

        {visible.length === 0 ? (
          filter === "closed" ? (
            <div className="flex flex-col items-center gap-2 px-6 py-14 text-center">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <CheckCircle2 size={18} />
              </span>
              <p className="text-sm font-medium text-slate-700">Нет завершенных заявок</p>
              <p className="max-w-xs text-xs text-slate-500">
                Здесь появятся обращения, которые закрыты и подтверждены исполнителем.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setRange("all");
                  onFilterChange("all");
                }}
                className={cn(btnSecondary, "mt-2 h-9 cursor-pointer")}
              >
                Вернуться ко всем
              </button>
            </div>
          ) : (
          <div className="flex flex-col items-center gap-2 px-6 py-14 text-center">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
              {hasRefinements ? <SearchX size={18} /> : <Inbox size={18} />}
            </span>
            <p className="text-sm font-medium text-slate-700">
              {hasRefinements ? "По вашему запросу ничего не найдено" : "В этой категории обращений нет"}
            </p>
            <p className="max-w-xs text-xs text-slate-500">
              {hasRefinements ? "Измените запрос или сбросьте фильтры." : "Новые обращения появятся здесь сразу после отправки."}
            </p>
            {hasRefinements && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setRange("all");
                }}
                className={cn(btnSecondary, "mt-2 h-9 cursor-pointer")}
              >
                Сбросить фильтры
              </button>
            )}
          </div>
          )
        ) : (
          <ul>
            {visible.map((t, i) => (
              <li key={t.id} className={cn(i > 0 && "border-t border-slate-100")}>
                <button
                  type="button"
                  onClick={() => onOpenTicket(t)}
                  className={cn(
                    "group block w-full px-4 py-4 text-left transition-colors hover:bg-slate-50 active:bg-slate-100 @2xl:px-6",
                    "focus-visible:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-500 focus-visible:ring-offset-2",
                  )}
                >
                  {/* Компактная карточка (узкий контейнер) */}
                  <span className="block @2xl:hidden">
                    <span className="flex items-start justify-between gap-3">
                      <span className="font-mono text-xs font-medium text-slate-400">#{t.id}</span>
                      <StatusBadge status={t.status} />
                    </span>
                    <span className="mt-2 block text-sm font-medium leading-snug text-slate-900">{t.title}</span>
                    <span className="mt-0.5 block text-xs text-slate-500">{t.category}</span>
                    <span className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock size={14} className="text-slate-400" />
                        {t.created}
                      </span>
                      <span className="inline-flex min-w-0 items-center gap-1.5">
                        <User size={14} className="shrink-0 text-slate-400" />
                        <span className="truncate">{assigneeLabel(t)}</span>
                      </span>
                    </span>
                  </span>

                  {/* Строка таблицы (широкий контейнер) */}
                  <span className={cn("hidden items-center @2xl:grid", GRID_COLS)}>
                    <span className="min-w-0">
                      <span className="line-clamp-2 block text-sm font-medium leading-snug text-slate-900 group-hover:text-emerald-800">
                        {t.title}
                      </span>
                      <span className="mt-1 block truncate text-xs text-slate-500">
                        <span className="font-mono font-medium text-slate-400">#{t.id}</span> · {t.category}
                      </span>
                    </span>
                    <span className="text-[13px] text-slate-600">{t.created}</span>
                    <span className="min-w-0">
                      <span className="block truncate text-[13px] font-medium text-slate-700">{t.assignee}</span>
                      {t.assigneeRole && <span className="block truncate text-xs text-slate-500">{t.assigneeRole}</span>}
                    </span>
                    <span>
                      <StatusBadge status={t.status} />
                    </span>
                    <ChevronRight size={16} className="shrink-0 text-slate-300 transition-all group-hover:translate-x-0.5 group-hover:text-slate-500" />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}

        {visible.length > 0 && (
          <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/50 px-4 py-3 text-xs text-slate-500 @2xl:px-6">
            <span>
              Показано {visible.length} из {tickets.length}
            </span>
            {hasRefinements && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setRange("all");
                }}
                className="rounded-md px-1.5 py-0.5 font-medium text-emerald-700 transition-colors hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
              >
                Сбросить фильтры
              </button>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
