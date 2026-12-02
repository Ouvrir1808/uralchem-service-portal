import {
  Database,
  FileSpreadsheet,
  KeyRound,
  Laptop,
  Monitor,
  ShieldCheck,
  Smartphone,
  type LucideIcon,
} from "lucide-react";

/* ───────────── Типы ───────────── */

export type Screen = "dashboard" | "tickets-list" | "article" | "incident" | "catalog" | "ticket-detail";
export type TicketStatus = "in_progress" | "approval" | "done";
export type TicketsFilter = "all" | "in-progress" | "pending" | "closed";
export type CatalogCategory = "all" | "equipment" | "access" | "software";
export type KbSection = "all" | "security" | "erp" | "remote";

export type NavTarget =
  | { screen: "dashboard" }
  | { screen: "tickets-list"; filter?: TicketsFilter }
  | { screen: "article"; articleId?: string; section?: KbSection }
  | { screen: "incident" }
  | { screen: "catalog"; itemId?: string; category?: CatalogCategory }
  | { screen: "ticket-detail"; ticketId: string };

export interface TicketStep {
  title: string;
  note: string;
  description: string;
  owner: string;
}

export interface FeedItem {
  id: string;
  kind: "event" | "comment";
  role: "employee" | "engineer" | "manager" | "system";
  author: string;
  text: string;
  time: string;
}

export interface Ticket {
  id: string;
  title: string;
  status: TicketStatus;
  /** 0..3 — индекс текущего шага, 4 — все шаги завершены */
  currentStep: number;
  category: string;
  priority: string;
  assignee: string;
  assigneeRole: string;
  /** Подпись даты создания для реестра: «Сегодня, 10:15», «12 мая» */
  created: string;
  /** Давность в днях — для фильтра по дате */
  ageDays: number;
  updated: string;
  sla: string;
  steps: TicketStep[];
  feed: FeedItem[];
}

export interface ChatCard {
  title: string;
  subtitle: string;
  target: NavTarget;
}

export interface ChatMessage {
  id: number;
  role: "assistant" | "user";
  text: string;
  chips?: string[];
  card?: ChatCard;
}

export interface ArticleStep {
  title: string;
  text: string;
}

export interface Article {
  id: string;
  section: Exclude<KbSection, "all">;
  category: string;
  title: string;
  intro: string;
  owner: string;
  regulation: string;
  actual: string;
  readTime: string;
  views: string;
  steps: ArticleStep[];
  primaryLabel: string;
  primaryToast: string;
  secondaryLabel: string;
}

export interface ChainStep {
  title: string;
  sub: string;
  sla: string;
  details: string;
}

export interface CatalogItem {
  id: string;
  category: Exclude<CatalogCategory, "all">;
  categoryLabel: string;
  title: string;
  desc: string;
  icon: LucideIcon;
  eta: string;
  paramLabel: string;
  options: string[];
  defaultReason: string;
  chain: ChainStep[];
}

/* ───────────── Константы ───────────── */

export const CURRENT_USER = {
  name: "Алексей Смирнов",
  short: "Алексей",
  initials: "АС",
  position: "Ведущий инженер-технолог",
  department: "Производственно-метрологическое управление",
};

export const CHAT_CHIPS = ["Как настроить VPN?", "Заказать монитор", "Сбой 1С"];

export const STATUS_META: Record<TicketStatus, { label: string; className: string }> = {
  in_progress: { label: "В работе", className: "bg-emerald-50 text-emerald-700 ring-emerald-600/15" },
  approval: { label: "На согласовании", className: "bg-amber-50 text-amber-700 ring-amber-600/15" },
  done: { label: "Выполнено", className: "bg-slate-100 text-slate-600 ring-slate-500/10" },
};

export const TICKET_TABS: { id: TicketsFilter; label: string }[] = [
  { id: "all", label: "Все" },
  { id: "in-progress", label: "В работе" },
  { id: "pending", label: "На согласовании" },
  { id: "closed", label: "Завершённые" },
];

export const CATALOG_CATEGORIES: { id: CatalogCategory; label: string; short: string }[] = [
  { id: "all", label: "Все категории", short: "Все" },
  { id: "equipment", label: "Оборудование и рабочее место", short: "Оборудование" },
  { id: "access", label: "Доступы и учётные записи", short: "Доступы" },
  { id: "software", label: "ПО и лицензии", short: "ПО и лицензии" },
];

export const KB_SECTIONS: { id: KbSection; label: string }[] = [
  { id: "all", label: "Все разделы" },
  { id: "security", label: "Информационная безопасность" },
  { id: "erp", label: "Инструкции 1С и ERP" },
  { id: "remote", label: "Удалённая работа и VPN" },
];

export function ticketMatchesFilter(t: Ticket, f: TicketsFilter) {
  if (f === "all") return true;
  if (f === "in-progress") return t.status === "in_progress";
  if (f === "pending") return t.status === "approval";
  return t.status === "done";
}

export const assigneeLabel = (t: Pick<Ticket, "assignee" | "assigneeRole">) =>
  t.assigneeRole ? `${t.assignee} (${t.assigneeRole})` : t.assignee;

/* ───────────── Заявки ───────────── */

const STEP_TITLES = ["Создано", "Согласование", "В работе", "Готово"];

const STEP_DESCRIPTIONS = [
  "Заявка зарегистрирована в системе и передана в маршрут обработки. Вы получите уведомление при смене этапа.",
  "Непосредственный руководитель подтверждает производственную необходимость. Обычно занимает до 4 рабочих часов.",
  "Инженер ИТ-поддержки выполняет настройку, проверяет работоспособность и согласует результат с вами.",
  "Результат подтверждён, заявка закрывается. Вы сможете оценить качество обслуживания.",
];

const STEP_OWNERS = ["Алексей Смирнов", "Руководитель подразделения", "Инженер ИТ-поддержки", "Служба ИТ"];

export function buildSteps(
  notes: [string, string, string, string],
  owners?: Partial<Record<number, string>>,
): TicketStep[] {
  return STEP_TITLES.map((title, i) => ({
    title,
    note: notes[i],
    description: STEP_DESCRIPTIONS[i],
    owner: owners?.[i] ?? STEP_OWNERS[i],
  }));
}

export const INITIAL_TICKETS: Ticket[] = [
  {
    id: "IT-19371",
    title: "Настройка корпоративного VPN-доступа",
    status: "in_progress",
    currentStep: 2,
    category: "Сеть и безопасность",
    priority: "Средний",
    assignee: "Иванов А.",
    assigneeRole: "1-я линия",
    created: "Сегодня, 10:15",
    ageDays: 0,
    updated: "сегодня, 11:09",
    sla: "до 18:00 сегодня",
    steps: buildSteps(
      [
        "А. Смирнов · сегодня, 10:15",
        "Одобрено: Петров В.С. · 10:42",
        "Иванов А. · SLA до 18:00",
        "Ожидается сегодня",
      ],
      { 1: "Петров В.С.", 2: "Иванов А. (1-я линия)" },
    ),
    feed: [
      { id: "f1", kind: "event", role: "system", author: "Система", text: "Заявка создана сотрудником Алексеем Смирновым", time: "Сегодня, 10:15" },
      { id: "f2", kind: "event", role: "system", author: "Система", text: "Отправлена на согласование: Петров В.С.", time: "Сегодня, 10:16" },
      { id: "f3", kind: "comment", role: "manager", author: "Петров В.С.", text: "Одобряю. Доступ необходим для работы во время командировок на площадки.", time: "Сегодня, 10:42" },
      { id: "f4", kind: "event", role: "system", author: "Система", text: "Статус изменён на «В работе» · исполнитель Иванов А.", time: "Сегодня, 10:50" },
      { id: "f5", kind: "comment", role: "engineer", author: "Андрей Иванов", text: "Здравствуйте! Взял заявку в работу. Создаю учётную запись на VPN-шлюзе и настраиваю профиль — потребуется около двух часов.", time: "Сегодня, 10:58" },
      { id: "f6", kind: "comment", role: "employee", author: "Алексей Смирнов", text: "Спасибо! Подскажите, нужен ли отдельный аппаратный токен?", time: "Сегодня, 11:05" },
      { id: "f7", kind: "comment", role: "engineer", author: "Андрей Иванов", text: "Токен не нужен — вход по доменному логину и одноразовому коду из приложения «Уралхим ID».", time: "Сегодня, 11:09" },
    ],
  },
  {
    id: "IT-19340",
    title: "Запрос лицензии 1C:Предприятие (ERP)",
    status: "approval",
    currentStep: 1,
    category: "Доступы и ПО",
    priority: "Средний",
    assignee: "Петров В.С.",
    assigneeRole: "Руководитель",
    created: "Вчера, 16:40",
    ageDays: 1,
    updated: "сегодня, 09:00",
    sla: "до завтра, 12:00",
    steps: buildSteps(
      [
        "А. Смирнов · вчера, 16:40",
        "Ожидает решения: Петров В.С.",
        "Назначается после согласования",
        "Ожидается завтра",
      ],
      { 1: "Петров В.С. (Руководитель)" },
    ),
    feed: [
      { id: "g1", kind: "event", role: "system", author: "Система", text: "Заявка создана сотрудником Алексеем Смирновым", time: "Вчера, 16:40" },
      { id: "g2", kind: "event", role: "system", author: "Система", text: "Отправлена на согласование: Петров В.С.", time: "Вчера, 16:41" },
      { id: "g3", kind: "event", role: "system", author: "Система", text: "Напоминание отправлено согласующему", time: "Сегодня, 09:00" },
    ],
  },
  {
    id: "IT-19298",
    title: "Дополнительный монитор 27\" в кабинет 304",
    status: "in_progress",
    currentStep: 2,
    category: "Оборудование",
    priority: "Низкий",
    assignee: "Склад ИТ",
    assigneeRole: "",
    created: "12 мая",
    ageDays: 4,
    updated: "вчера, 15:20",
    sla: "до 19 мая",
    steps: buildSteps(
      [
        "А. Смирнов · 12 мая",
        "Одобрено: Петров В.С. · 12 мая",
        "Склад ИТ · монитор зарезервирован",
        "Выдача до 19 мая",
      ],
      { 1: "Петров В.С.", 2: "Склад ИТ" },
    ),
    feed: [
      { id: "m1", kind: "event", role: "system", author: "Система", text: "Заявка создана сотрудником Алексеем Смирновым", time: "12 мая, 09:20" },
      { id: "m2", kind: "comment", role: "manager", author: "Петров В.С.", text: "Согласовано, монитор нужен для работы с чертежами.", time: "12 мая, 11:05" },
      { id: "m3", kind: "event", role: "system", author: "Система", text: "Статус изменён на «В работе» · Склад ИТ", time: "13 мая, 10:00" },
      { id: "m4", kind: "comment", role: "engineer", author: "Склад ИТ", text: "Монитор Dell U2723QE зарезервирован. Курьер доставит его в кабинет 304 до 19 мая.", time: "Вчера, 15:20" },
    ],
  },
  {
    id: "IT-18950",
    title: "Замена картриджа в сетевом принтере",
    status: "done",
    currentStep: 4,
    category: "АХО и периферия",
    priority: "Низкий",
    assignee: "Сервисный центр",
    assigneeRole: "",
    created: "2 мая",
    ageDays: 14,
    updated: "3 мая",
    sla: "выполнено в срок",
    steps: buildSteps(
      ["А. Смирнов · 2 мая", "Не требуется для расходных материалов", "Сервисный центр · 3 мая", "Закрыто 3 мая, 11:00"],
      { 2: "Сервисный центр" },
    ),
    feed: [
      { id: "h1", kind: "event", role: "system", author: "Система", text: "Заявка создана сотрудником Алексеем Смирновым", time: "2 мая, 09:30" },
      { id: "h2", kind: "comment", role: "engineer", author: "Сервисный центр", text: "Картридж заменён, пробная печать выполнена успешно.", time: "3 мая, 10:40" },
      { id: "h3", kind: "event", role: "system", author: "Система", text: "Заявка закрыта · оценка 5/5", time: "3 мая, 11:00" },
    ],
  },
];

/* ───────────── База знаний ───────────── */

export const ARTICLES: Article[] = [
  {
    id: "vpn",
    section: "remote",
    category: "Сеть и безопасность",
    title: "Настройка корпоративного VPN для удалённой работы",
    intro:
      "Безопасное подключение к внутренним ресурсам Уралхима из дома или командировки. Инструкция актуальна для Windows 10/11 и macOS. На настройку уходит около 7 минут.",
    owner: "Служба ИБ",
    regulation: "Регламент ИБ-402",
    actual: "Актуально на 2025 год",
    readTime: "7 мин",
    views: "2 340 просмотров",
    steps: [
      {
        title: "Установите клиент OpenVPN Connect",
        text: "Скачайте клиент из Software Center или с внутреннего зеркала ПО. Версия — не ниже 3.4. Права администратора не требуются.",
      },
      {
        title: "Скачайте персональный конфигурационный файл",
        text: "Нажмите кнопку «Скачать конфигуратор (.ovpn)» ниже и импортируйте файл в клиент: File → Import Profile → Upload File.",
      },
      {
        title: "Подключите двухфакторную аутентификацию",
        text: "Отсканируйте QR-код в приложении «Уралхим ID». Одноразовый код потребуется при каждом подключении к VPN.",
      },
      {
        title: "Подключитесь и проверьте доступ",
        text: "Введите доменный логин и код из приложения, дождитесь статуса Connected и откройте intranet.uralchim.local для проверки.",
      },
    ],
    primaryLabel: "Скачать конфигуратор (.ovpn)",
    primaryToast: "Файл uralchim-vpn-asmirnov.ovpn загружен",
    secondaryLabel: "Запросить права доступа",
  },
  {
    id: "ad",
    section: "security",
    category: "Информационная безопасность",
    title: "Как сменить или восстановить пароль Active Directory",
    intro: "Самостоятельный сброс доменного пароля без обращения в техподдержку. Занимает около 3 минут.",
    owner: "Служба ИТ-инфраструктуры",
    regulation: "Регламент ИБ-118",
    actual: "Актуально на 2025 год",
    readTime: "3 мин",
    views: "5 120 просмотров",
    steps: [
      { title: "Откройте портал самообслуживания", text: "Перейдите на pass.uralchim.local с рабочего компьютера или через VPN." },
      { title: "Подтвердите личность", text: "Введите табельный номер и код из SMS, отправленный на корпоративный номер." },
      { title: "Задайте новый пароль", text: "Минимум 12 символов, буквы разного регистра, цифра и спецсимвол. Последние 5 паролей использовать нельзя." },
      { title: "Обновите пароль на устройствах", text: "Войдите заново на ПК, в почту и на мобильные устройства с корпоративной почтой." },
    ],
    primaryLabel: "Открыть портал сброса пароля",
    primaryToast: "Портал самообслуживания открыт в новой вкладке",
    secondaryLabel: "Запросить права доступа",
  },
  {
    id: "erp1c",
    section: "erp",
    category: "Бизнес-приложения",
    title: "Вход в 1С:ERP и решение ошибок авторизации",
    intro: "Что проверить, если 1С:ERP не принимает логин или пароль. Большинство проблем решается за 5 минут без обращения в поддержку.",
    owner: "Служба бизнес-приложений",
    regulation: "Регламент ИТ-214",
    actual: "Актуально на 2025 год",
    readTime: "5 мин",
    views: "1 870 просмотров",
    steps: [
      { title: "Проверьте раскладку и Caps Lock", text: "Логин вводится в формате ivanov_a. Убедитесь, что включена латиница и выключен Caps Lock." },
      { title: "Убедитесь, что пароль не истёк", text: "Доменный пароль действует 90 дней. Если срок истёк — сбросьте его по инструкции для Active Directory." },
      { title: "Очистите кэш клиента 1С", text: "Закройте 1С, удалите папку кэша в %LOCALAPPDATA%\\1C\\1cv8 и запустите клиент заново." },
      { title: "Проверьте статус сервиса", text: "Если сбой массовый, на главной странице портала появится предупреждение. В этом случае достаточно подождать." },
    ],
    primaryLabel: "Скачать памятку (.pdf)",
    primaryToast: "Памятка «Ошибки авторизации 1С» загружена",
    secondaryLabel: "Запросить права доступа",
  },
];

/* ───────────── Каталог услуг ───────────── */

export const CATALOG_ITEMS: CatalogItem[] = [
  {
    id: "laptop",
    category: "equipment",
    categoryLabel: "Оборудование",
    title: "Ноутбук",
    desc: "Lenovo ThinkPad / Dell Latitude",
    icon: Laptop,
    eta: "3–5 раб. дней",
    paramLabel: "Конфигурация",
    options: ["Стандартная · 16 ГБ", "Инженерная · 32 ГБ"],
    defaultReason: "Текущий ноутбук выработал ресурс и не справляется с инженерным ПО. Прошу заменить на актуальную модель.",
    chain: [
      { title: "Руководитель", sub: "Подтверждает нужду", sla: "до 4 ч", details: "Руководитель подразделения подтверждает производственную необходимость оборудования." },
      { title: "Закупки", sub: "Проверка остатков", sla: "до 1 дня", details: "Отдел закупок проверяет наличие устройств на складе и бюджет подразделения." },
      { title: "Выдача", sub: "На ИТ-складе", sla: "по готовности", details: "Вы получите уведомление, когда устройство будет готово к выдаче на ИТ-складе." },
    ],
  },
  {
    id: "monitor",
    category: "equipment",
    categoryLabel: "Оборудование",
    title: "27\" Монитор",
    desc: "Dell / LG, IPS, 2560×1440",
    icon: Monitor,
    eta: "1–2 раб. дня",
    paramLabel: "Тип матрицы",
    options: ["IPS · QHD", "IPS · 4K UHD"],
    defaultReason: "Работаю с чертежами и таблицами в нескольких окнах — требуется второй монитор большой диагонали.",
    chain: [
      { title: "Руководитель", sub: "Подтверждает нужду", sla: "до 4 ч", details: "Руководитель подразделения подтверждает необходимость дополнительного монитора." },
      { title: "ИТ-склад", sub: "Резерв устройства", sla: "до 4 ч", details: "Склад резервирует монитор из свободных остатков и готовит его к выдаче." },
      { title: "Автовыдача", sub: "Пункт выдачи", sla: "мгновенно", details: "Заявка закрывается автоматически, QR-код для получения придёт в уведомлении." },
    ],
  },
  {
    id: "sim",
    category: "equipment",
    categoryLabel: "Оборудование",
    title: "Корпоративная SIM",
    desc: "Мобильная связь для сотрудников",
    icon: Smartphone,
    eta: "2–3 раб. дня",
    paramLabel: "Тарифный план",
    options: ["Городской · безлимит", "Командировочный · РФ"],
    defaultReason: "Регулярные выезды на производственные площадки, требуется постоянная связь с диспетчерской.",
    chain: [
      { title: "Руководитель", sub: "Подтверждает нужду", sla: "до 4 ч", details: "Руководитель подтверждает необходимость корпоративной связи для должности." },
      { title: "Служба связи", sub: "Выбор тарифа", sla: "до 1 дня", details: "Служба связи подбирает тариф в рамках лимита подразделения." },
      { title: "Автовыдача", sub: "Курьер / офис", sla: "по готовности", details: "SIM-карта будет передана в офисе или доставлена курьером на площадку." },
    ],
  },
  {
    id: "sap",
    category: "access",
    categoryLabel: "Доступы и ПО",
    title: "Права в SAP",
    desc: "Роли и полномочия в SAP ERP",
    icon: ShieldCheck,
    eta: "до 1 раб. дня",
    paramLabel: "Уровень доступа",
    options: ["Чтение", "Запись"],
    defaultReason: "Для подготовки производственной отчётности необходим доступ к модулю PP и аналитике по выпуску продукции.",
    chain: [
      { title: "Руководитель", sub: "Подтверждает нужду", sla: "до 4 ч", details: "Руководитель подтверждает, что доступ необходим для выполнения должностных обязанностей." },
      { title: "Служба ИБ", sub: "Проверка рисков", sla: "до 1 дня", details: "Служба информационной безопасности проверяет разделение полномочий (SoD) и уровень доступа." },
      { title: "Автовыдача", sub: "Роли назначаются", sla: "мгновенно", details: "После согласования роли в SAP будут назначены автоматически, вход потребуется выполнить заново." },
    ],
  },
  {
    id: "vpn",
    category: "access",
    categoryLabel: "Доступы и ПО",
    title: "VPN-доступ",
    desc: "Удалённый доступ к сети Уралхима",
    icon: KeyRound,
    eta: "до 1 раб. дня",
    paramLabel: "Тип доступа",
    options: ["Постоянный", "На время командировки"],
    defaultReason: "Необходим доступ к внутренним системам во время работы из командировок и удалённо.",
    chain: [
      { title: "Руководитель", sub: "Подтверждает нужду", sla: "до 4 ч", details: "Руководитель подтверждает необходимость удалённого доступа." },
      { title: "Служба ИБ", sub: "Проверка рисков", sla: "до 1 дня", details: "Служба ИБ проверяет устройство и политику двухфакторной аутентификации." },
      { title: "Автовыдача", sub: "Профиль VPN", sla: "мгновенно", details: "Профиль VPN создаётся автоматически, конфигурацию можно скачать в базе знаний." },
    ],
  },
  {
    id: "onec",
    category: "software",
    categoryLabel: "Доступы и ПО",
    title: "Лицензия 1С:ERP",
    desc: "Клиентская лицензия 1С:Предприятие",
    icon: Database,
    eta: "1–2 раб. дня",
    paramLabel: "Тип лицензии",
    options: ["Клиентская (CAL)", "Расширенная"],
    defaultReason: "Требуется рабочее место в 1С:ERP для ведения производственного учёта и подготовки отчётности.",
    chain: [
      { title: "Руководитель", sub: "Подтверждает нужду", sla: "до 4 ч", details: "Руководитель подтверждает необходимость рабочего места в 1С." },
      { title: "Бизнес-приложения", sub: "Проверка лицензий", sla: "до 1 дня", details: "Служба бизнес-приложений проверяет свободные лицензии и роли пользователя." },
      { title: "Автовыдача", sub: "Лицензия назначена", sla: "мгновенно", details: "Лицензия закрепляется за вашей учётной записью, перезапустите клиент 1С." },
    ],
  },
  {
    id: "office",
    category: "software",
    categoryLabel: "Доступы и ПО",
    title: "Microsoft 365",
    desc: "Word, Excel, Teams, OneDrive",
    icon: FileSpreadsheet,
    eta: "до 1 раб. дня",
    paramLabel: "Тарифный план",
    options: ["Стандарт", "Расширенный · Power BI"],
    defaultReason: "Нужны Excel и Teams для работы с отчётами и совещаний с площадками.",
    chain: [
      { title: "Руководитель", sub: "Подтверждает нужду", sla: "до 4 ч", details: "Руководитель подтверждает необходимость лицензии." },
      { title: "Лицензирование", sub: "Проверка пакета", sla: "до 1 дня", details: "Отдел лицензирования проверяет остатки лицензий в подразделении." },
      { title: "Автовыдача", sub: "Активация", sla: "мгновенно", details: "Лицензия активируется автоматически, приложения появятся в Software Center." },
    ],
  },
];

/* ───────────── Уведомления ───────────── */

export const NOTIFICATIONS = [
  { id: 1, title: "Петров В.С. одобрил заявку #IT-19371", time: "сегодня, 10:42", target: { screen: "ticket-detail", ticketId: "IT-19371" } as NavTarget },
  { id: 2, title: "Плановые работы на почтовом сервере: сб, 02:00–04:00", time: "вчера", target: { screen: "dashboard" } as NavTarget },
  { id: 3, title: "Новая инструкция: «Настройка корпоративного VPN»", time: "3 дня назад", target: { screen: "article", articleId: "vpn" } as NavTarget },
];

/* ───────────── Ответы ассистента ───────────── */

export interface AssistantReply {
  text: string;
  card?: ChatCard;
  target?: NavTarget;
}

export function resolveReply(raw: string): AssistantReply {
  const q = raw.toLowerCase();

  if (/vpn|впн|удал[её]нн|удал[её]нка/.test(q)) {
    return {
      text: "Нашёл инструкцию по настройке корпоративного VPN и открыл её. Всего 4 шага, около 7 минут. Если нужны права — могу оформить запрос.",
      card: { title: "Настройка корпоративного VPN", subtitle: "База знаний · Сеть и безопасность", target: { screen: "article", articleId: "vpn" } },
      target: { screen: "article", articleId: "vpn" },
    };
  }
  if (/парол/.test(q)) {
    return {
      text: "Открыл инструкцию по сбросу пароля Active Directory — это можно сделать самостоятельно за 3 минуты.",
      card: { title: "Сброс пароля Active Directory", subtitle: "База знаний · Информационная безопасность", target: { screen: "article", articleId: "ad" } },
      target: { screen: "article", articleId: "ad" },
    };
  }
  if (/лиценз/.test(q)) {
    return {
      text: "Открыл каталог на услуге «Лицензия 1С:ERP». Выберите тип лицензии и добавьте обоснование.",
      card: { title: "Лицензия 1С:ERP", subtitle: "Каталог услуг · 1–2 раб. дня", target: { screen: "catalog", itemId: "onec" } },
      target: { screen: "catalog", itemId: "onec" },
    };
  }
  if (/принтер|картридж|печат/.test(q)) {
    return {
      text: "Заявка по принтеру #IT-18950 «Замена картриджа» уже выполнена. Если проблема повторилась — откройте обращение и напишите комментарий.",
      card: { title: "#IT-18950 · Выполнено", subtitle: "Сервисный центр", target: { screen: "ticket-detail", ticketId: "IT-18950" } },
      target: { screen: "ticket-detail", ticketId: "IT-18950" },
    };
  }
  if (/1с|1c|сбо[йя]|ошибк|авторизац|не работает|не могу/.test(q)) {
    return {
      text: "Подготовил черновик обращения по сбою 1С на основе нашего диалога. Проверьте описание, при необходимости приложите скриншот и отправьте в техподдержку.",
      card: { title: "Сообщить о сбое", subtitle: "Черновик · 1С, площадка ПМУ", target: { screen: "incident" } },
      target: { screen: "incident" },
    };
  }
  if (/sap|сап|права|доступ/.test(q)) {
    return {
      text: "Открыл каталог на услуге «Права в SAP». Укажите уровень доступа и обоснование — согласование займёт до одного рабочего дня.",
      card: { title: "Права в SAP", subtitle: "Каталог услуг · до 1 раб. дня", target: { screen: "catalog", itemId: "sap" } },
      target: { screen: "catalog", itemId: "sap" },
    };
  }
  if (/ноутбук|laptop/.test(q)) {
    return {
      text: "Открыл каталог на услуге «Ноутбук». Выберите конфигурацию и добавьте обоснование.",
      card: { title: "Ноутбук", subtitle: "Каталог услуг · 3–5 раб. дней", target: { screen: "catalog", itemId: "laptop" } },
      target: { screen: "catalog", itemId: "laptop" },
    };
  }
  if (/sim\b|сим-?карт|мобильн|связь/.test(q)) {
    return {
      text: "Открыл каталог на услуге «Корпоративная SIM».",
      card: { title: "Корпоративная SIM", subtitle: "Каталог услуг · 2–3 раб. дня", target: { screen: "catalog", itemId: "sim" } },
      target: { screen: "catalog", itemId: "sim" },
    };
  }
  if (/монитор|заказ|оборудован|экран/.test(q)) {
    return {
      text: "Открыл каталог на услуге «27\" Монитор». Цепочка согласования: руководитель → склад → автовыдача, обычно до двух рабочих дней.",
      card: { title: "27\" Монитор", subtitle: "Каталог услуг · 1–2 раб. дня", target: { screen: "catalog", itemId: "monitor" } },
      target: { screen: "catalog", itemId: "monitor" },
    };
  }
  if (/все заявки|мои заявки|мои обращения|реестр|список/.test(q)) {
    return {
      text: "Открыл реестр ваших обращений — там можно фильтровать заявки по статусу и искать по номеру.",
      card: { title: "Мои обращения", subtitle: "Реестр · 4 заявки", target: { screen: "tickets-list", filter: "all" } },
      target: { screen: "tickets-list", filter: "all" },
    };
  }
  if (/статус|заявк|it-\d+|обращени/.test(q)) {
    return {
      text: "По заявке #IT-19371 «Настройка корпоративного VPN-доступа» сейчас идёт настройка инженером 1-й линии. Ориентировочный срок — до 18:00 сегодня.",
      card: { title: "#IT-19371 · В работе", subtitle: "Исполнитель: Иванов А. (1-я линия)", target: { screen: "ticket-detail", ticketId: "IT-19371" } },
      target: { screen: "ticket-detail", ticketId: "IT-19371" },
    };
  }
  if (/спасибо|благодар/.test(q)) {
    return { text: "Всегда пожалуйста! Если появятся вопросы — я на связи." };
  }
  if (/привет|здравств|добрый/.test(q)) {
    return { text: "Здравствуйте! Подскажу инструкцию, помогу оформить заявку или сообщить о сбое." };
  }
  return {
    text: "Пока я умею подсказывать инструкции, оформлять услуги и принимать сообщения о сбоях. Выберите вариант ниже или уточните запрос — например, «статус заявки» или «пароль».",
  };
}
