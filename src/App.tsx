import { useCallback, useEffect, useRef, useState } from "react";
import { CheckCircle2, Sparkles, X } from "lucide-react";
import {
  ARTICLES,
  CATALOG_ITEMS,
  CHAT_CHIPS,
  CURRENT_USER,
  INITIAL_TICKETS,
  buildSteps,
  resolveReply,
  type CatalogCategory,
  type ChatMessage,
  type FeedItem,
  type KbSection,
  type NavTarget,
  type Screen,
  type Ticket,
  type TicketsFilter,
} from "./data";
import Header from "./components/Header";
import { MobileNavDrawer, Sidebar } from "./components/Sidebar";
import AssistantPanel from "./components/AssistantPanel";
import Dashboard from "./screens/Dashboard";
import TicketsListScreen from "./screens/TicketsListScreen";
import ArticleScreen from "./screens/ArticleScreen";
import IncidentScreen, { type IncidentPayload } from "./screens/IncidentScreen";
import CatalogScreen, { type OrderPayload } from "./screens/CatalogScreen";
import TicketDetailScreen from "./screens/TicketDetailScreen";
import { cn } from "./utils/cn";

interface ToastState {
  id: number;
  title: string;
  description?: string;
}

const INITIAL_CHAT: ChatMessage[] = [
  {
    id: 1,
    role: "assistant",
    text: `Здравствуйте, ${CURRENT_USER.short}! Я ассистент Уралхим: подскажу инструкцию, помогу оформить заявку или сообщить о сбое.`,
  },
  { id: 2, role: "user", text: "Не могу зайти в 1С — пишет «ошибка авторизации»" },
  {
    id: 3,
    role: "assistant",
    text: "Понимаю. На площадке ПМУ сейчас фиксируются задержки сервера 1С — инженеры уже работают. Если проблема не уйдёт, подготовлю черновик обращения. Могу помочь и с другим:",
    chips: CHAT_CHIPS,
  },
];

const pad = (n: number) => String(n).padStart(2, "0");
const nowTime = () => {
  const d = new Date();
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

function incidentTitle(p: IncidentPayload) {
  if (/авторизац/i.test(p.description)) return `Сбой ${p.service}: ошибка авторизации`;
  const short = p.description.length > 42 ? `${p.description.slice(0, 42).replace(/\s+\S*$/, "")}…` : p.description;
  return `Сбой ${p.service}: ${short}`;
}

export default function App() {
  /* ───────── Ключевое состояние приложения ───────── */
  const [currentScreen, setCurrentScreen] = useState<Screen>("dashboard");
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [openSubmenus, setOpenSubmenus] = useState<Record<string, boolean>>({ tickets: true, catalog: false, kb: false });
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(INITIAL_CHAT);
  const [activeTicket, setActiveTicket] = useState<Ticket | null>(null);

  /* ───────── Вспомогательное состояние ───────── */
  const [tickets, setTickets] = useState<Ticket[]>(INITIAL_TICKETS);
  const [ticketsFilter, setTicketsFilter] = useState<TicketsFilter>("all");
  const [activeArticleId, setActiveArticleId] = useState("vpn");
  const [kbSection, setKbSection] = useState<KbSection>("all");
  const [catalogItemId, setCatalogItemId] = useState("sap");
  const [catalogCategory, setCatalogCategory] = useState<CatalogCategory>("all");
  const [isTyping, setIsTyping] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  // Адаптивные шторки
  const [mobileNavOpen, setMobileNavOpen] = useState(false); // < 1024px
  const [assistantOpen, setAssistantOpen] = useState(false); // < 1280px

  const mainRef = useRef<HTMLElement>(null);
  const msgId = useRef(100);
  const ticketSeq = useRef(19412);
  const feedSeq = useRef(0);

  /* ───────── Шторки: Esc и автосброс при смене брейкпоинта ───────── */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileNavOpen(false);
        setAssistantOpen(false);
      }
    };
    const lg = window.matchMedia("(min-width: 1024px)");
    const xl = window.matchMedia("(min-width: 1280px)");
    const onLg = () => lg.matches && setMobileNavOpen(false);
    const onXl = () => xl.matches && setAssistantOpen(false);
    window.addEventListener("keydown", onKey);
    lg.addEventListener("change", onLg);
    xl.addEventListener("change", onXl);
    return () => {
      window.removeEventListener("keydown", onKey);
      lg.removeEventListener("change", onLg);
      xl.removeEventListener("change", onXl);
    };
  }, []);

  const openMobileNav = () => {
    setAssistantOpen(false);
    setMobileNavOpen(true);
  };
  const openAssistant = () => {
    setMobileNavOpen(false);
    setAssistantOpen(true);
  };

  /* ───────── Тост ───────── */
  const showToast = useCallback((title: string, description?: string) => {
    setToast({ id: Date.now(), title, description });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3800);
    return () => clearTimeout(t);
  }, [toast]);

  /* ───────── Навигация ───────── */
  const openSection = useCallback((key: string) => setOpenSubmenus((prev) => (prev[key] ? prev : { ...prev, [key]: true })), []);

  const navigate = useCallback(
    (target: NavTarget) => {
      switch (target.screen) {
        case "tickets-list":
          setTicketsFilter(target.filter ?? "all");
          openSection("tickets");
          break;
        case "ticket-detail": {
          const found = tickets.find((t) => t.id === target.ticketId);
          if (!found) return;
          setActiveTicket(found);
          openSection("tickets");
          break;
        }
        case "article": {
          const art = target.articleId
            ? ARTICLES.find((a) => a.id === target.articleId)
            : target.section && target.section !== "all"
              ? ARTICLES.find((a) => a.section === target.section)
              : ARTICLES[0];
          const resolved = art ?? ARTICLES[0];
          setActiveArticleId(resolved.id);
          setKbSection(target.section ?? (target.articleId ? resolved.section : "all"));
          openSection("kb");
          break;
        }
        case "catalog": {
          const cat = target.category ?? "all";
          setCatalogCategory(cat);
          if (target.itemId && CATALOG_ITEMS.some((c) => c.id === target.itemId)) {
            setCatalogItemId(target.itemId);
          } else if (cat !== "all") {
            const current = CATALOG_ITEMS.find((c) => c.id === catalogItemId);
            if (!current || current.category !== cat) {
              const first = CATALOG_ITEMS.find((c) => c.category === cat);
              if (first) setCatalogItemId(first.id);
            }
          }
          openSection("catalog");
          break;
        }
        default:
          break;
      }
      setCurrentScreen(target.screen);
      mainRef.current?.scrollTo({ top: 0 });
    },
    [tickets, catalogItemId, openSection],
  );

  /** Навигация из шторки: переключаем экран и закрываем меню. */
  const navigateFromDrawer = (target: NavTarget) => {
    navigate(target);
    setMobileNavOpen(false);
  };

  const selectCatalogCategory = (cat: CatalogCategory) => navigate({ screen: "catalog", category: cat });

  /* ───────── Чат ───────── */
  const pushAssistant = useCallback((msg: Omit<ChatMessage, "id" | "role">, delay = 850) => {
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      setChatMessages((prev) => [...prev, { ...msg, id: msgId.current++, role: "assistant" }]);
    }, delay);
  }, []);

  const sendMessage = useCallback(
    (text: string) => {
      setChatMessages((prev) => [...prev, { id: msgId.current++, role: "user", text }]);
      const reply = resolveReply(text);
      if (reply.target) navigate(reply.target);
      pushAssistant({ text: reply.text, card: reply.card, chips: CHAT_CHIPS.filter((c) => c !== text) });
    },
    [navigate, pushAssistant],
  );

  const attachToChat = useCallback(
    (fileName: string) => {
      setChatMessages((prev) => [...prev, { id: msgId.current++, role: "user", text: `📎 ${fileName}` }]);
      pushAssistant({
        text: "Файл получен. Я приложу его к обращению, когда вы будете оформлять заявку или сообщать о сбое.",
        chips: CHAT_CHIPS,
      });
    },
    [pushAssistant],
  );

  /* ───────── Заявки ───────── */
  const appendFeed = useCallback((ticketId: string, item: Omit<FeedItem, "id">) => {
    const full: FeedItem = { ...item, id: `u${feedSeq.current++}` };
    setTickets((prev) => prev.map((t) => (t.id === ticketId ? { ...t, feed: [...t.feed, full] } : t)));
    setActiveTicket((prev) => (prev && prev.id === ticketId ? { ...prev, feed: [...prev.feed, full] } : prev));
  }, []);

  const sendTicketComment = (text: string) => {
    if (!activeTicket) return;
    const ticket = activeTicket;
    const stamp = () => `Сегодня, ${nowTime()}`;
    appendFeed(ticket.id, { kind: "comment", role: "employee", author: CURRENT_USER.name, text, time: stamp() });
    if (ticket.status === "done") return;
    setTimeout(() => {
      if (ticket.status === "in_progress") {
        appendFeed(ticket.id, {
          kind: "comment",
          role: "engineer",
          author: ticket.assignee,
          text: "Принял, проверю и вернусь с ответом в течение часа.",
          time: stamp(),
        });
      } else {
        appendFeed(ticket.id, { kind: "event", role: "system", author: "Система", text: "Ваш комментарий передан согласующему", time: stamp() });
      }
    }, 1600);
  };

  const finishSubmission = (ticket: Ticket, title: string, description: string) => {
    setTickets((prev) => [ticket, ...prev]);
    setCurrentScreen("dashboard");
    mainRef.current?.scrollTo({ top: 0 });
    showToast(title, description);
  };

  const submitIncident = (p: IncidentPayload) => {
    const id = `IT-${ticketSeq.current++}`;
    const time = nowTime();
    const high = p.severity === "Блокирует работу";
    const ticket: Ticket = {
      id,
      title: incidentTitle(p),
      status: "in_progress",
      currentStep: 2,
      category: `Инциденты · ${p.service}`,
      priority: high ? "Высокий" : "Низкий",
      assignee: "Дежурный инженер",
      assigneeRole: "1-я линия",
      created: `Сегодня, ${time}`,
      ageDays: 0,
      updated: "только что",
      sla: high ? "до 2 часов" : "до 1 раб. дня",
      steps: buildSteps(
        [`А. Смирнов · сегодня, ${time}`, "Не требуется для инцидентов", `Дежурный инженер · SLA ${high ? "2 ч" : "1 раб. день"}`, "Ожидается в течение дня"],
        { 2: "Дежурный инженер (1-я линия)" },
      ),
      feed: [
        { id: `${id}-1`, kind: "event", role: "system", author: "Система", text: "Обращение создано сотрудником Алексеем Смирновым", time: `Сегодня, ${time}` },
        { id: `${id}-2`, kind: "event", role: "system", author: "Система", text: `Критичность: ${p.severity.toLowerCase()} · назначена группа «${p.service}»`, time: `Сегодня, ${time}` },
        { id: `${id}-3`, kind: "comment", role: "employee", author: CURRENT_USER.name, text: p.description, time: `Сегодня, ${time}` },
      ],
    };
    finishSubmission(
      ticket,
      `Обращение #${id} отправлено`,
      p.attachments > 0 ? `Вложений: ${p.attachments}. Инженеры подключатся в течение 15 минут.` : "Инженеры подключатся в течение 15 минут.",
    );
    pushAssistant(
      {
        text: `Обращение #${id} передано в техподдержку. Я сообщу, как только инженер возьмёт его в работу.`,
        card: { title: `#${id} · В работе`, subtitle: "Сбой · дежурный инженер", target: { screen: "ticket-detail", ticketId: id } },
        chips: CHAT_CHIPS,
      },
      1100,
    );
  };

  const submitOrder = (p: OrderPayload) => {
    const id = `IT-${ticketSeq.current++}`;
    const time = nowTime();
    const ticket: Ticket = {
      id,
      title: `Заказ: ${p.item.title} (${p.option})`,
      status: "approval",
      currentStep: 1,
      category: p.item.categoryLabel,
      priority: "Средний",
      assignee: "Петров В.С.",
      assigneeRole: "Руководитель",
      created: `Сегодня, ${time}`,
      ageDays: 0,
      updated: "только что",
      sla: p.item.eta,
      steps: buildSteps(
        [`А. Смирнов · сегодня, ${time}`, "Ожидает решения: Петров В.С.", "Назначается после согласования", `Ожидается: ${p.item.eta}`],
        { 1: "Петров В.С. (Руководитель)" },
      ),
      feed: [
        { id: `${id}-1`, kind: "event", role: "system", author: "Система", text: "Заявка создана сотрудником Алексеем Смирновым", time: `Сегодня, ${time}` },
        { id: `${id}-2`, kind: "comment", role: "employee", author: CURRENT_USER.name, text: p.reason, time: `Сегодня, ${time}` },
        { id: `${id}-3`, kind: "event", role: "system", author: "Система", text: `Отправлена на согласование: ${p.item.chain.map((c) => c.title).join(" → ")}`, time: `Сегодня, ${time}` },
      ],
    };
    finishSubmission(ticket, `Заявка #${id} отправлена на согласование`, `${p.item.title} · ${p.option}`);
  };

  /* ───────── Данные для экранов ───────── */
  const counts = {
    inProgress: tickets.filter((t) => t.status === "in_progress").length,
    pending: tickets.filter((t) => t.status === "approval").length,
  };
  const article = ARTICLES.find((a) => a.id === activeArticleId) ?? ARTICLES[0];
  const catalogItem = CATALOG_ITEMS.find((c) => c.id === catalogItemId) ?? CATALOG_ITEMS[0];

  const sidebarState = { currentScreen, openSubmenus, ticketsFilter, catalogCategory, kbSection, counts };
  const toggleSubmenu = (key: string) => setOpenSubmenus((prev) => ({ ...prev, [key]: !prev[key] }));
  const expandWithSubmenu = (key: string) => {
    setIsSidebarCollapsed(false);
    setOpenSubmenus((prev) => ({ ...prev, [key]: true }));
  };

  const renderScreen = () => {
    switch (currentScreen) {
      case "dashboard":
        return (
          <Dashboard
            tickets={tickets}
            onOpenTicket={(t) => navigate({ screen: "ticket-detail", ticketId: t.id })}
            onNavigate={navigate}
          />
        );
      case "tickets-list":
        return (
          <TicketsListScreen
            tickets={tickets}
            filter={ticketsFilter}
            onFilterChange={(f) => navigate({ screen: "tickets-list", filter: f })}
            onOpenTicket={(t) => navigate({ screen: "ticket-detail", ticketId: t.id })}
            onNavigate={navigate}
          />
        );
      case "article":
        return (
          <ArticleScreen
            key={article.id}
            article={article}
            related={ARTICLES.filter((a) => a.id !== article.id)}
            onNavigate={navigate}
            onPrimaryAction={() => showToast(article.primaryToast, "Файл сохранён в папку «Загрузки»")}
            onRequestAccess={() => {
              navigate({ screen: "catalog", itemId: article.id === "vpn" ? "vpn" : "sap" });
              showToast("Запрос прав доступа", "Укажите параметры и обоснование — заявку увидит ваш руководитель");
            }}
          />
        );
      case "incident":
        return <IncidentScreen onSubmit={submitIncident} onCancel={() => navigate({ screen: "dashboard" })} />;
      case "catalog":
        return (
          <CatalogScreen
            key={catalogItem.id}
            selectedItemId={catalogItem.id}
            category={catalogCategory}
            onSelectItem={setCatalogItemId}
            onSelectCategory={selectCatalogCategory}
            onSubmit={submitOrder}
          />
        );
      case "ticket-detail":
        return activeTicket ? (
          <TicketDetailScreen
            key={activeTicket.id}
            ticket={activeTicket}
            onBack={() => navigate({ screen: "tickets-list", filter: ticketsFilter })}
            onSendComment={sendTicketComment}
          />
        ) : null;
    }
  };

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-surface font-sans text-slate-900">
      {/* Левое меню: десктоп ≥ 1024px */}
      <Sidebar
        {...sidebarState}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed((v) => !v)}
        onToggleSubmenu={toggleSubmenu}
        onExpandWithSubmenu={expandWithSubmenu}
        onNavigate={navigate}
      />

      {/* Центральная колонка: шапка + рабочая область */}
      <div className="flex min-w-0 flex-1 flex-col">
        <Header tickets={tickets} onNavigate={navigate} onOpenMenu={openMobileNav} onOpenAssistant={openAssistant} />

        <main ref={mainRef} className="scroll-thin min-h-0 flex-1 overflow-y-auto overflow-x-hidden">
          <div className="px-4 pb-28 pt-5 sm:px-6 md:pb-10 lg:px-8 lg:pb-8 lg:pt-8">
            <div className="@container mx-auto w-full max-w-[920px]">
              <div key={currentScreen} className="animate-fade-up">
                {renderScreen()}
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* ИИ-ассистент: колонка ≥ 1280px, шторка справа < 1280px */}
      <AssistantPanel
        isOpen={assistantOpen}
        onClose={() => setAssistantOpen(false)}
        messages={chatMessages}
        isTyping={isTyping}
        onSend={sendMessage}
        onAttach={attachToChat}
        onNavigate={(t) => {
          navigate(t);
          setAssistantOpen(false);
        }}
      />

      {/* Оверлей ассистента */}
      <div
        onClick={() => setAssistantOpen(false)}
        aria-hidden="true"
        className={cn(
          "fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-md transition-[opacity,visibility] duration-200 ease-out xl:hidden",
          assistantOpen ? "visible opacity-100" : "pointer-events-none invisible opacity-0",
        )}
      />

      {/* Мобильная шторка меню + оверлей */}
      <MobileNavDrawer
        {...sidebarState}
        isOpen={mobileNavOpen}
        onClose={() => setMobileNavOpen(false)}
        onContactSupport={openAssistant}
        onToggleSubmenu={toggleSubmenu}
        onExpandWithSubmenu={expandWithSubmenu}
        onNavigate={navigateFromDrawer}
      />

      {/* FAB ИИ-помощника — смартфоны */}
      <button
        type="button"
        onClick={openAssistant}
        aria-label="Открыть ИИ-помощника"
        className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-4 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-brand text-white shadow-lg shadow-emerald-700/30 transition-all hover:shadow-xl active:scale-90 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/30 md:hidden"
      >
        <Sparkles size={22} />
        <span className="absolute right-1 top-1 h-3 w-3 rounded-full bg-white ring-2 ring-brand">
          <span className="absolute inset-0 animate-ping rounded-full bg-white/70" />
        </span>
      </button>

      {/* Тост */}
      {toast && (
        <div
          key={toast.id}
          role="status"
          className="fixed bottom-24 left-1/2 z-[60] flex w-[min(420px,calc(100vw-2rem))] animate-toast-in items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl shadow-slate-900/10 md:bottom-6"
        >
          <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-brand">
            <CheckCircle2 size={16} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="break-words text-sm font-semibold text-slate-900">{toast.title}</p>
            {toast.description && <p className="mt-0.5 text-xs leading-relaxed text-slate-500">{toast.description}</p>}
          </div>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Закрыть уведомление"
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
          >
            <X size={14} />
          </button>
        </div>
      )}
    </div>
  );
}
