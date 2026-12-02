import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, Bell, BookOpen, FileText, Inbox, LayoutGrid, Menu, Search, Sparkles, TriangleAlert, X } from "lucide-react";
import { ARTICLES, CATALOG_ITEMS, CURRENT_USER, NOTIFICATIONS, type NavTarget, type Ticket } from "../data";
import { useClickOutside } from "../hooks";
import { cn } from "../utils/cn";
import Logo from "./Logo";

interface HeaderProps {
  tickets: Ticket[];
  onNavigate: (target: NavTarget) => void;
  onOpenMenu: () => void;
  onOpenAssistant: () => void;
}

interface SearchEntry {
  id: string;
  title: string;
  subtitle: string;
  icon: typeof Search;
  target: NavTarget;
}

export default function Header({ tickets, onNavigate, onOpenMenu, onOpenAssistant }: HeaderProps) {
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileSearch, setMobileSearch] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [unread, setUnread] = useState(true);
  const inputRef = useRef<HTMLInputElement>(null);

  const closeSearch = () => {
    setSearchOpen(false);
    setMobileSearch(false);
  };
  const searchRef = useClickOutside<HTMLDivElement>(searchOpen || mobileSearch, closeSearch);
  const notifRef = useClickOutside<HTMLDivElement>(notifOpen, () => setNotifOpen(false));

  // ⌘K / Ctrl+K — фокус на поиске, Esc — закрыть
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setMobileSearch(true);
        setSearchOpen(true);
        requestAnimationFrame(() => inputRef.current?.focus());
      }
      if (e.key === "Escape") {
        setSearchOpen(false);
        setMobileSearch(false);
        setNotifOpen(false);
        inputRef.current?.blur();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const index = useMemo<SearchEntry[]>(
    () => [
      ...ARTICLES.map((a) => ({
        id: `a-${a.id}`,
        title: a.title,
        subtitle: `База знаний · ${a.category}`,
        icon: BookOpen,
        target: { screen: "article", articleId: a.id } as NavTarget,
      })),
      ...CATALOG_ITEMS.map((c) => ({
        id: `c-${c.id}`,
        title: `Заказать: ${c.title}`,
        subtitle: `Каталог услуг · ${c.eta}`,
        icon: LayoutGrid,
        target: { screen: "catalog", itemId: c.id } as NavTarget,
      })),
      {
        id: "incident",
        title: "Сообщить о сбое",
        subtitle: "Инцидент · 1С, почта, сеть",
        icon: TriangleAlert,
        target: { screen: "incident" } as NavTarget,
      },
      {
        id: "tickets",
        title: "Мои обращения",
        subtitle: "Реестр заявок",
        icon: Inbox,
        target: { screen: "tickets-list", filter: "all" } as NavTarget,
      },
      ...tickets.map((t) => ({
        id: `t-${t.id}`,
        title: `#${t.id} · ${t.title}`,
        subtitle: `Мои заявки · ${t.status === "done" ? "Завершена" : "Активна"}`,
        icon: Inbox,
        target: { screen: "ticket-detail", ticketId: t.id } as NavTarget,
      })),
    ],
    [tickets],
  );

  const results = useMemo(() => {
    const q = query.trim().toLowerCase().replace(/^#/, "");
    if (!q) return index.slice(0, 5);
    return index.filter((e) => (e.title + " " + e.subtitle).toLowerCase().includes(q)).slice(0, 6);
  }, [query, index]);

  const pick = (entry: SearchEntry) => {
    onNavigate(entry.target);
    setQuery("");
    closeSearch();
    inputRef.current?.blur();
  };

  const openMobileSearch = () => {
    setMobileSearch(true);
    setSearchOpen(true);
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  return (
    <header className="relative z-20 flex h-16 shrink-0 items-center gap-2 border-b border-slate-200 bg-white px-3 sm:gap-3 sm:px-5">
      {/* Гамбургер + логотип (только < 1024px; на десктопе логотип в сайдбаре) */}
      <div className="flex shrink-0 items-center gap-1 lg:hidden">
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label="Открыть меню"
          className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-600 transition-all hover:bg-slate-100 hover:text-slate-900 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
        >
          <Menu size={20} />
        </button>
        <button
          type="button"
          onClick={() => onNavigate({ screen: "dashboard" })}
          aria-label="Уралхим Сервис — на главную"
          className="rounded-lg px-1 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
        >
          <Logo />
        </button>
      </div>

      {/* Умный поиск: на <768px — оверлей поверх шапки, открывается по лупе */}
      <div
        ref={searchRef}
        className={cn(
          mobileSearch ? "absolute inset-0 z-30 flex items-center gap-2 bg-white px-3" : "hidden",
          "md:static md:z-auto md:flex md:min-w-0 md:flex-1 md:items-center md:bg-transparent md:p-0",
        )}
      >
        <div className="relative min-w-0 flex-1 md:mx-auto md:max-w-[520px]">
          <div
            className={cn(
              "flex h-10 items-center gap-2.5 rounded-full border bg-slate-50 px-4 transition-all",
              searchOpen ? "border-brand bg-white ring-4 ring-brand/10" : "border-slate-200 hover:border-slate-300 hover:bg-white",
            )}
          >
            <Search size={16} className="shrink-0 text-slate-400" />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSearchOpen(true);
              }}
              onFocus={() => setSearchOpen(true)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && results[0]) pick(results[0]);
              }}
              placeholder="Поиск услуг, заявок, инструкций…"
              className="min-w-0 flex-1 bg-transparent text-base text-slate-900 placeholder:text-slate-400 focus:outline-none sm:text-sm"
              aria-label="Умный поиск"
            />
            <kbd className="hidden shrink-0 items-center gap-0.5 rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[11px] font-medium text-slate-500 lg:flex">
              ⌘K
            </kbd>
          </div>

          {searchOpen && (
            <div className="absolute left-0 right-0 top-12 z-40 animate-pop overflow-hidden rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl shadow-slate-900/5">
              <p className="px-3 pb-1 pt-2 text-[11px] font-medium uppercase tracking-wider text-slate-400">
                {query.trim() ? "Результаты" : "Быстрый переход"}
              </p>
              <div className="scroll-thin max-h-[60dvh] overflow-y-auto">
                {results.length === 0 && (
                  <div className="px-3 py-6 text-center text-sm text-slate-500">Ничего не найдено по запросу «{query}»</div>
                )}
                {results.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => pick(r)}
                    className="group flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors hover:bg-slate-50 focus-visible:bg-slate-50 focus-visible:outline-none"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500 transition-colors group-hover:bg-emerald-50 group-hover:text-emerald-600">
                      <r.icon size={16} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-slate-800">{r.title}</span>
                      <span className="block truncate text-xs text-slate-500">{r.subtitle}</span>
                    </span>
                    <ArrowUpRight size={16} className="shrink-0 text-slate-300 transition-colors group-hover:text-emerald-600" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={closeSearch}
          aria-label="Закрыть поиск"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-500 transition-all hover:bg-slate-100 hover:text-slate-900 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 md:hidden"
        >
          <X size={20} />
        </button>
      </div>

      {/* Правая часть */}
      <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-2">
        {/* Круглая кнопка поиска (смартфоны) */}
        <button
          type="button"
          onClick={openMobileSearch}
          aria-label="Поиск"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-600 transition-all hover:bg-slate-100 hover:text-slate-900 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 md:hidden"
        >
          <Search size={16} />
        </button>

        <div
          className="hidden items-center gap-2 whitespace-nowrap rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 xl:flex"
          title="Мониторинг: 1С, почта, сеть, SAP — без инцидентов"
        >
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
          </span>
          Все сервисы в норме
        </div>

        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setNotifOpen((v) => !v);
              setUnread(false);
            }}
            className={cn(
              "relative flex h-9 w-9 items-center justify-center rounded-full text-slate-500 transition-all hover:bg-slate-100 hover:text-slate-900 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2",
              notifOpen && "bg-slate-100 text-slate-900",
            )}
            aria-label="Уведомления"
            aria-expanded={notifOpen}
          >
            <Bell size={16} />
            {unread && <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-brand ring-2 ring-white" />}
          </button>

          {notifOpen && (
            <div className="fixed left-3 right-3 top-[68px] z-40 animate-pop overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-900/5 sm:absolute sm:left-auto sm:right-0 sm:top-12 sm:w-80">
              <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                <span className="text-sm font-semibold text-slate-900">Уведомления</span>
                <span className="text-xs text-slate-400">{NOTIFICATIONS.length} за неделю</span>
              </div>
              <ul className="p-1.5">
                {NOTIFICATIONS.map((n) => (
                  <li key={n.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onNavigate(n.target);
                        setNotifOpen(false);
                      }}
                      className="flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-slate-50 focus-visible:bg-slate-50 focus-visible:outline-none"
                    >
                      <FileText size={16} className="mt-0.5 shrink-0 text-slate-400" />
                      <span>
                        <span className="block text-sm text-slate-800">{n.title}</span>
                        <span className="text-xs text-slate-400">{n.time}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Кнопка ИИ-помощника (< 1280px) */}
        <button
          type="button"
          onClick={onOpenAssistant}
          aria-label="Открыть ИИ-помощника"
          className="inline-flex h-9 items-center gap-2 rounded-xl bg-brand px-2.5 text-sm font-semibold text-white shadow-sm shadow-emerald-900/10 transition-all hover:bg-brand-hover active:scale-95 active:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 focus-visible:ring-offset-2 md:px-3 xl:hidden"
        >
          <Sparkles size={16} />
          <span className="hidden md:inline">ИИ-помощник</span>
        </button>

        <button
          type="button"
          className="flex items-center gap-2.5 rounded-full p-0.5 transition-all hover:bg-slate-50 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 2xl:pr-3"
          title={`${CURRENT_USER.name} · ${CURRENT_USER.position}`}
          aria-label={CURRENT_USER.name}
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-brand text-xs font-semibold text-white ring-2 ring-white">
            {CURRENT_USER.initials}
          </span>
          <span className="hidden whitespace-nowrap text-left 2xl:block">
            <span className="block text-[13px] font-medium leading-tight text-slate-900">{CURRENT_USER.name}</span>
            <span className="block text-[11px] leading-tight text-slate-500">ПМУ</span>
          </span>
        </button>
      </div>
    </header>
  );
}
