import { ArrowRight, ArrowUpRight, BookOpen, Box, ChevronRight, Clock, Plus, Search, Zap, type LucideIcon } from "lucide-react";
import { ARTICLES, CURRENT_USER, assigneeLabel, type NavTarget, type Ticket } from "../data";
import { StatusBadge, btnPrimary, card } from "../components/ui";
import { cn } from "../utils/cn";

interface DashboardProps {
  tickets: Ticket[];
  onOpenTicket: (ticket: Ticket) => void;
  onNavigate: (target: NavTarget) => void;
}

function greeting() {
  const h = new Date().getHours();
  if (h < 5) return "Доброй ночи";
  if (h < 12) return "Доброе утро";
  if (h < 18) return "Добрый день";
  return "Добрый вечер";
}

function activeLabel(n: number) {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return `${n} активная заявка`;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return `${n} активные заявки`;
  return `${n} активных заявок`;
}

export default function Dashboard({ tickets, onOpenTicket, onNavigate }: DashboardProps) {
  const latest = tickets.slice(0, 2);
  const activeCount = tickets.filter((t) => t.status !== "done").length;

  const quick: { icon: LucideIcon; title: string; desc: string; target: NavTarget }[] = [
    { icon: Zap, title: "Сообщить о сбое", desc: "1С, почта, сеть, оборудование", target: { screen: "incident" } },
    { icon: Box, title: "Заказать услугу", desc: "Оборудование, доступы, связь", target: { screen: "catalog" } },
    { icon: Search, title: "База знаний", desc: "Инструкции и регламенты", target: { screen: "article" } },
  ];

  return (
    <div className="space-y-5 sm:space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
          {greeting()}, {CURRENT_USER.short}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          {activeCount > 0 ? `У вас ${activeLabel(activeCount)}. Чем помочь сегодня?` : "Активных заявок нет. Чем помочь сегодня?"}
        </p>
      </div>

      {/* Быстрые действия */}
      <section aria-label="Быстрые действия" className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
        {quick.map((q) => (
          <button
            key={q.title}
            type="button"
            onClick={() => onNavigate(q.target)}
            className={cn(
              card,
              "group flex cursor-pointer items-center gap-4 p-4 text-left transition-all duration-200 sm:flex-col sm:items-stretch sm:gap-0 sm:p-5",
              "hover:-translate-y-0.5 hover:border-emerald-500 hover:shadow-md hover:shadow-emerald-900/5",
              "active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 focus-visible:ring-offset-2",
            )}
          >
            <span className="flex shrink-0 items-start justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 transition-colors group-hover:bg-brand group-hover:text-white">
                <q.icon size={18} />
              </span>
              <ArrowUpRight size={16} className="hidden text-slate-300 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand sm:block" />
            </span>
            <span className="min-w-0 flex-1 sm:mt-4">
              <span className="block text-[15px] font-semibold text-slate-900">{q.title}</span>
              <span className="mt-0.5 block text-xs text-slate-500">{q.desc}</span>
            </span>
            <ArrowUpRight size={16} className="shrink-0 text-slate-300 transition-colors group-hover:text-brand sm:hidden" />
          </button>
        ))}
      </section>

      {/* Последние заявки */}
      <section className={card} aria-label="Текущие обращения">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-3 px-4 pb-4 pt-5 sm:px-6">
          <h2 className="text-base font-semibold text-slate-900">Текущие обращения</h2>
          <button
            type="button"
            onClick={() => onNavigate({ screen: "tickets-list", filter: "all" })}
            className="ml-auto inline-flex h-8 items-center gap-1 rounded-lg px-2 text-sm font-medium text-emerald-700 transition-all hover:bg-emerald-50 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 sm:order-last sm:ml-0"
          >
            Смотреть все
            <ArrowRight size={16} />
          </button>
          <button
            type="button"
            onClick={() => onNavigate({ screen: "catalog" })}
            className={cn(btnPrimary, "order-last w-full sm:order-none sm:ml-auto sm:w-auto")}
          >
            <Plus size={16} />
            Подать заявку
          </button>
        </div>

        {latest.length === 0 ? (
          <div className="border-t border-slate-100 px-6 py-10 text-center text-sm text-slate-500">Обращений пока нет</div>
        ) : (
          <ul className="border-t border-slate-100">
            {latest.map((t, i) => (
              <li key={t.id} className={cn(i > 0 && "border-t border-slate-100")}>
                <button
                  type="button"
                  onClick={() => onOpenTicket(t)}
                  className={cn(
                    "group flex w-full flex-col gap-2.5 px-4 py-3.5 text-left transition-colors hover:bg-slate-50 active:bg-slate-100 sm:flex-row sm:items-center sm:gap-4 sm:px-6 sm:py-4",
                    "focus-visible:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-500 focus-visible:ring-offset-2",
                    i === latest.length - 1 && "rounded-b-2xl",
                  )}
                >
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-col gap-0.5 sm:flex-row sm:items-center sm:gap-2">
                      <span className="font-mono text-xs font-medium text-slate-400">#{t.id}</span>
                      <span className="text-sm font-medium text-slate-900 sm:truncate">{t.title}</span>
                    </span>
                    <span className="mt-1.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-slate-500">
                      <Clock size={14} className="shrink-0 text-slate-400" />
                      {t.created} · {assigneeLabel(t)}
                    </span>
                  </span>
                  <span className="flex items-center gap-3">
                    <StatusBadge status={t.status} />
                    <ChevronRight size={16} className="hidden shrink-0 text-slate-300 transition-all group-hover:translate-x-0.5 group-hover:text-slate-500 sm:block" />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Популярные инструкции */}
      <section className={card} aria-label="Популярные инструкции">
        <div className="flex items-center justify-between gap-3 px-4 pb-4 pt-5 sm:px-6">
          <h2 className="text-base font-semibold text-slate-900">Популярные инструкции</h2>
          <button
            type="button"
            onClick={() => onNavigate({ screen: "article" })}
            className="inline-flex h-8 items-center rounded-lg px-2 text-xs font-medium text-emerald-700 transition-all hover:bg-emerald-50 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 sm:text-sm"
          >
            Вся база знаний
          </button>
        </div>
        <ul className="border-t border-slate-100">
          {ARTICLES.map((a, i) => (
            <li key={a.id} className={cn(i > 0 && "border-t border-slate-100")}>
              <button
                type="button"
                onClick={() => onNavigate({ screen: "article", articleId: a.id })}
                className={cn(
                  "group flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-slate-50 active:bg-slate-100 sm:gap-4 sm:px-6",
                  "focus-visible:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-500 focus-visible:ring-offset-2",
                  i === ARTICLES.length - 1 && "rounded-b-2xl",
                )}
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500 transition-colors group-hover:bg-emerald-50 group-hover:text-emerald-600">
                  <BookOpen size={16} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium text-slate-900 sm:truncate">{a.title}</span>
                  <span className="block text-xs text-slate-500">
                    {a.category} · {a.readTime} чтения
                  </span>
                </span>
                <span className="hidden whitespace-nowrap text-xs text-slate-400 @2xl:block">{a.views}</span>
                <ChevronRight size={16} className="shrink-0 text-slate-300 transition-all group-hover:translate-x-0.5 group-hover:text-slate-500" />
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
