import {
  BookOpen,
  ChevronRight,
  Home,
  Inbox,
  LayoutGrid,
  PanelLeftClose,
  PanelLeftOpen,
  Phone,
  TriangleAlert,
  X,
  type LucideIcon,
} from "lucide-react";
import {
  CATALOG_CATEGORIES,
  CURRENT_USER,
  KB_SECTIONS,
  type CatalogCategory,
  type KbSection,
  type NavTarget,
  type Screen,
  type TicketsFilter,
} from "../data";
import { cn } from "../utils/cn";
import Logo from "./Logo";

export interface SidebarState {
  currentScreen: Screen;
  openSubmenus: Record<string, boolean>;
  ticketsFilter: TicketsFilter;
  catalogCategory: CatalogCategory;
  kbSection: KbSection;
  counts: { inProgress: number; pending: number };
}

interface NavActions {
  onToggleSubmenu: (key: string) => void;
  onExpandWithSubmenu: (key: string) => void;
  onNavigate: (target: NavTarget) => void;
}

/* ───────────── Пункты меню ───────────── */

interface RowProps {
  icon: LucideIcon;
  label: string;
  collapsed: boolean;
  tall: boolean;
  highlighted?: boolean;
  emphasized?: boolean;
  iconClassName?: string;
  chevron?: "open" | "closed";
  dot?: boolean;
  expanded?: boolean;
  onClick: () => void;
}

function NavRow({ icon: Icon, label, collapsed, tall, highlighted, emphasized, iconClassName, chevron, dot, expanded, onClick }: RowProps) {
  return (
    <div className="group relative">
      <button
        type="button"
        onClick={onClick}
        aria-label={label}
        aria-expanded={expanded}
        aria-current={highlighted ? "page" : undefined}
        className={cn(
          "flex w-full items-center gap-3 overflow-hidden rounded-xl px-[15px] text-sm font-medium transition-all active:scale-[0.98]",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2",
          tall ? "h-11" : "h-10",
          highlighted
            ? "bg-emerald-50 text-emerald-800"
            : emphasized
              ? "text-slate-900 hover:bg-slate-50"
              : "text-slate-600 hover:bg-slate-50 hover:text-slate-900",
        )}
      >
        <span className="relative shrink-0">
          <Icon size={18} className={cn(highlighted || emphasized ? "text-brand" : "text-slate-500", iconClassName)} />
          {dot && collapsed && <span className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-brand ring-2 ring-white" />}
        </span>
        <span className="flex-1 truncate whitespace-nowrap text-left">{label}</span>
        {!collapsed && chevron && (
          <span className="shrink-0 text-slate-400">
            <ChevronRight size={16} className={cn("transition-transform duration-200 ease-out", expanded && "rotate-90")} />
          </span>
        )}
      </button>

      {collapsed && (
        <span
          role="tooltip"
          className="pointer-events-none absolute left-full top-1/2 z-50 ml-3 -translate-y-1/2 -translate-x-1 whitespace-nowrap rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-white opacity-0 shadow-lg transition-all duration-150 group-hover:translate-x-0 group-hover:opacity-100 group-has-[:focus-visible]:translate-x-0 group-has-[:focus-visible]:opacity-100"
        >
          {label}
        </span>
      )}
    </div>
  );
}

interface SubItem {
  label: string;
  active: boolean;
  target: NavTarget;
}

function SubMenu({ open, items, tall, onNavigate }: { open: boolean; items: SubItem[]; tall: boolean; onNavigate: (t: NavTarget) => void }) {
  return (
    <div
      className={cn(
        "grid transition-all",
        open ? "spring-enter grid-rows-[1fr] opacity-100" : "ease-exit grid-rows-[0fr] opacity-0",
      )}
      aria-hidden={!open}
    >
      <div className="overflow-hidden">
        <ul className="ml-[26px] mt-1 flex flex-col gap-0.5 border-l border-slate-200 pb-1 pl-2.5">
          {items.map((s) => (
            <li key={s.label}>
              <button
                type="button"
                tabIndex={open ? 0 : -1}
                onClick={() => onNavigate(s.target)}
                aria-current={s.active ? "page" : undefined}
                className={cn(
                  "flex w-full items-center rounded-lg px-3 text-left text-[13px] font-medium transition-all active:scale-[0.98]",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2",
                  tall ? "min-h-10 py-2" : "min-h-9 py-1.5",
                  s.active ? "bg-emerald-50 font-semibold text-emerald-700" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900",
                )}
              >
                {s.label}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ───────────── Дерево навигации ───────────── */

interface NavTreeProps extends SidebarState, NavActions {
  collapsed: boolean;
  isDrawer: boolean;
}

function NavTree({
  currentScreen,
  openSubmenus,
  ticketsFilter,
  catalogCategory,
  kbSection,
  counts,
  collapsed,
  isDrawer,
  onToggleSubmenu,
  onExpandWithSubmenu,
  onNavigate,
}: NavTreeProps) {
  const tall = isDrawer;

  const ticketsActive = currentScreen === "tickets-list" || currentScreen === "ticket-detail";
  const catalogActive = currentScreen === "catalog";
  const kbActive = currentScreen === "article";

  const ticketItems: SubItem[] = [
    { label: "Все заявки", filter: "all" },
    { label: `В работе (${counts.inProgress})`, filter: "in-progress" },
    { label: `На согласовании (${counts.pending})`, filter: "pending" },
    { label: "Завершённые", filter: "closed" },
  ].map((i) => ({
    label: i.label,
    active: currentScreen === "tickets-list" && ticketsFilter === i.filter,
    target: { screen: "tickets-list", filter: i.filter as TicketsFilter },
  }));

  const catalogItems: SubItem[] = CATALOG_CATEGORIES.map((c) => ({
    label: c.label,
    active: catalogActive && catalogCategory === c.id,
    target: { screen: "catalog", category: c.id },
  }));

  const kbItems: SubItem[] = KB_SECTIONS.map((s) => ({
    label: s.label,
    active: kbActive && kbSection === s.id,
    target: { screen: "article", section: s.id },
  }));

  /**
   * Клик по разделу с подпунктами:
   *  • свёрнутый рейл — разворачиваем меню и раскрываем раздел;
   *  • шторка — только раскрываем/скрываем аккордеон (чтобы не закрыть шторку до выбора подпункта);
   *  • десктоп — если мы вне раздела, открываем его корневой экран (аккордеон раскроется сам), иначе — переключаем аккордеон.
   */
  const handleParent = (key: string, sectionActive: boolean, root: NavTarget) => {
    if (collapsed) return onExpandWithSubmenu(key);
    if (isDrawer) return onToggleSubmenu(key);
    if (!sectionActive) return onNavigate(root);
    onToggleSubmenu(key);
  };

  const sections: {
    key: string;
    icon: LucideIcon;
    label: string;
    active: boolean;
    items: SubItem[];
    root: NavTarget;
    dot?: boolean;
  }[] = [
    { key: "tickets", icon: Inbox, label: "Мои заявки", active: ticketsActive, items: ticketItems, root: { screen: "tickets-list", filter: "all" }, dot: true },
    { key: "catalog", icon: LayoutGrid, label: "Каталог услуг", active: catalogActive, items: catalogItems, root: { screen: "catalog" } },
    { key: "kb", icon: BookOpen, label: "База знаний", active: kbActive, items: kbItems, root: { screen: "article" } },
  ];

  return (
    <nav
      className={cn(
        "flex flex-col gap-1",
        isDrawer ? "" : "flex-1 overflow-y-auto overflow-x-hidden px-3 py-3 scroll-thin",
      )}
      aria-label="Основная навигация"
    >
      <NavRow
        icon={Home}
        label="Главная"
        collapsed={collapsed}
        tall={tall}
        highlighted={currentScreen === "dashboard"}
        onClick={() => onNavigate({ screen: "dashboard" })}
      />

      {sections.map((sec) => {
        const open = !!openSubmenus[sec.key] && !collapsed;
        const hasActiveChild = sec.items.some((i) => i.active);
        return (
          <div key={sec.key}>
            <NavRow
              icon={sec.icon}
              label={sec.label}
              collapsed={collapsed}
              tall={tall}
              highlighted={sec.active && !(open && hasActiveChild)}
              emphasized={sec.active && open && hasActiveChild}
              dot={sec.dot}
              expanded={open}
              chevron={open ? "open" : "closed"}
              onClick={() => handleParent(sec.key, sec.active, sec.root)}
            />
            <SubMenu open={open} items={sec.items} tall={tall} onNavigate={onNavigate} />
          </div>
        );
      })}

      <NavRow
        icon={TriangleAlert}
        label="Сообщить о сбое"
        collapsed={collapsed}
        tall={tall}
        highlighted={currentScreen === "incident"}
        iconClassName="!text-amber-500"
        onClick={() => onNavigate({ screen: "incident" })}
      />
    </nav>
  );
}

function HelpCard() {
  return (
    <div className="p-3">
      <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
          <Phone size={16} className="text-emerald-600" />
          Горячая линия ИТ
        </div>
        <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
          Круглосуточно, доб. <span className="font-semibold text-slate-700">5-55</span>
          <br />
          или спросите ИИ-помощника.
        </p>
      </div>
    </div>
  );
}

/* ───────────── Десктопный сайдбар (≥1024px) ───────────── */

interface DesktopSidebarProps extends SidebarState, NavActions {
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

export function Sidebar({ isCollapsed, onToggleCollapse, ...rest }: DesktopSidebarProps) {
  return (
    <aside
      className={cn(
        "relative z-30 hidden shrink-0 flex-col border-r border-slate-200 bg-white transition-[width] duration-300 ease-out lg:flex",
        isCollapsed ? "w-18" : "w-60",
      )}
    >
      {/* Верхняя строка: логотип + кнопка сворачивания 32×32 */}
      <div
        className={cn(
          "flex h-16 shrink-0 items-center border-b border-slate-200 transition-all duration-300",
          isCollapsed ? "justify-center" : "justify-between pl-5 pr-3",
        )}
      >
        {!isCollapsed && <Logo className="min-w-0 overflow-hidden" hideBadgeOnXs={false} />}

        <div className="group relative shrink-0">
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={isCollapsed ? "Развернуть меню" : "Свернуть меню"}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-all hover:bg-slate-100 hover:text-slate-900 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
          >
            {isCollapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
          </button>
          <span
            role="tooltip"
            className={cn(
              "pointer-events-none absolute z-50 whitespace-nowrap rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-white opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100 group-has-[:focus-visible]:opacity-100",
              isCollapsed ? "left-full top-1/2 ml-3 -translate-y-1/2" : "right-0 top-full mt-2",
            )}
          >
            {isCollapsed ? "Развернуть меню" : "Свернуть меню"}
          </span>
        </div>
      </div>

      <NavTree {...rest} collapsed={isCollapsed} isDrawer={false} />

      {!isCollapsed && <HelpCard />}
    </aside>
  );
}

/* ───────────── Мобильная шторка (<1024px) ───────────── */

interface DrawerProps extends SidebarState, NavActions {
  isOpen: boolean;
  onClose: () => void;
  onContactSupport: () => void;
}

/**
 * Мобильное/планшетное меню (< 1024px) — парящая модальная карточка:
 * оверлей + карточка с отступом от краёв экрана. Скроллится только тело,
 * шапка с крестиком и подвал с профилем всегда остаются на виду.
 */
export function MobileNavDrawer({ isOpen, onClose, onContactSupport, ...rest }: DrawerProps) {
  return (
    <div className="lg:hidden">
      {/* Оверлей */}
      <div
        onClick={onClose}
        aria-hidden="true"
        className={cn(
          "fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-md transition-[opacity,visibility] duration-200 ease-out",
          isOpen ? "visible opacity-100" : "pointer-events-none invisible opacity-0",
        )}
      />

      {/* Парящая карточка меню */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Меню навигации"
        className={cn(
          "fixed bottom-3 left-3 top-3 z-50 flex w-[calc(100%-24px)] max-w-[320px] flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-2xl",
          "transition-[transform,visibility]",
          isOpen
            ? "spring-enter animate-in slide-in-from-left visible translate-x-0"
            : "ease-exit invisible -translate-x-full",
        )}
      >
        {/* Шапка карточки */}
        <div className="flex shrink-0 items-center justify-between border-b border-slate-100 p-5 pb-3">
          <Logo hideBadgeOnXs={false} />
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть меню"
            className="rounded-full p-2 text-slate-500 transition-all hover:bg-slate-100 hover:text-slate-900 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
          >
            <X size={20} />
          </button>
        </div>

        {/* Скроллируемое тело */}
        <div className="scrollbar-thin min-h-0 flex-1 space-y-1 overflow-y-auto overscroll-contain p-4">
          <NavTree {...rest} collapsed={false} isDrawer />
        </div>

        {/* Фиксированный подвал */}
        <div className="shrink-0 rounded-b-3xl border-t border-slate-100 bg-slate-50/50 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-brand text-xs font-semibold text-white ring-2 ring-white">
              {CURRENT_USER.initials}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-900">{CURRENT_USER.name}</p>
              <p className="truncate text-xs text-slate-500">{CURRENT_USER.position}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onContactSupport}
            className="mt-3 flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-all hover:border-slate-300 hover:bg-slate-100 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
          >
            <Phone size={16} className="text-emerald-600" />
            Связаться с поддержкой
          </button>
        </div>
      </aside>
    </div>
  );
}
