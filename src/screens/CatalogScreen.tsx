import { useState } from "react";
import { ArrowRight, Check, Clock, Send } from "lucide-react";
import { CATALOG_CATEGORIES, CATALOG_ITEMS, type CatalogCategory, type CatalogItem } from "../data";
import { Field, btnPrimary, card, inputBase } from "../components/ui";
import { cn } from "../utils/cn";

export interface OrderPayload {
  item: CatalogItem;
  option: string;
  reason: string;
}

interface CatalogScreenProps {
  selectedItemId: string;
  category: CatalogCategory;
  onSelectItem: (id: string) => void;
  onSelectCategory: (c: CatalogCategory) => void;
  onSubmit: (payload: OrderPayload) => void;
}

function SectionTitle({ n, title, hint }: { n: number; title: string; hint?: string }) {
  return (
    <div className="mb-4 flex flex-wrap items-center gap-x-2.5 gap-y-1">
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-600/15">
        {n}
      </span>
      <h2 className="text-base font-semibold text-slate-900">{title}</h2>
      {hint && <span className="text-xs text-slate-400">{hint}</span>}
    </div>
  );
}

/** Экран монтируется заново (key) при смене услуги — локальные поля сбрасываются к значениям по умолчанию. */
export default function CatalogScreen({ selectedItemId, category, onSelectItem, onSelectCategory, onSubmit }: CatalogScreenProps) {
  const item = CATALOG_ITEMS.find((i) => i.id === selectedItemId) ?? CATALOG_ITEMS[0];
  const [optionIdx, setOptionIdx] = useState(0);
  const [reason, setReason] = useState(item.defaultReason);
  const [chainIdx, setChainIdx] = useState(0);

  const shown = category === "all" ? CATALOG_ITEMS : CATALOG_ITEMS.filter((i) => i.category === category);
  const canSubmit = reason.trim().length >= 10;
  const chainStep = item.chain[chainIdx];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">Каталог услуг</h1>
        <p className="mt-1 text-sm text-slate-500">Выберите услугу, укажите параметры — маршрут согласования построится автоматически.</p>
      </div>

      {/* 1. Выбор услуги */}
      <section className={cn(card, "p-4 sm:p-6")}>
        <SectionTitle n={1} title="Выберите услугу" />

        {/* Категории */}
        <div role="tablist" aria-label="Категории услуг" className="scroll-thin -mx-4 mb-4 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
          <div className="flex min-w-max gap-2">
            {CATALOG_CATEGORIES.map((c) => {
              const count = c.id === "all" ? CATALOG_ITEMS.length : CATALOG_ITEMS.filter((i) => i.category === c.id).length;
              const selected = category === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => onSelectCategory(c.id)}
                  className={cn(
                    "inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 text-[13px] font-medium transition-all active:scale-95",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 focus-visible:ring-offset-2",
                    selected
                      ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                      : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900",
                  )}
                >
                  {c.short}
                  <span className={cn("text-[11px]", selected ? "text-emerald-600" : "text-slate-400")}>{count}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 @2xl:grid-cols-4">
          {shown.map((c) => {
            const selected = c.id === item.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => onSelectItem(c.id)}
                aria-pressed={selected}
                className={cn(
                  "group relative flex min-w-0 flex-col rounded-2xl border p-3.5 text-left transition-all duration-200 active:scale-[0.98] sm:p-4",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 focus-visible:ring-offset-2",
                  selected
                    ? "border-brand bg-emerald-50/40 ring-4 ring-brand/10"
                    : "border-slate-200 bg-white hover:border-emerald-400 hover:shadow-md hover:shadow-emerald-900/5 sm:hover:-translate-y-0.5",
                )}
              >
                {selected && (
                  <span className="absolute right-3 top-3 flex h-5 w-5 animate-pop items-center justify-center rounded-full bg-brand text-white">
                    <Check size={12} strokeWidth={3} />
                  </span>
                )}
                <span
                  className={cn(
                    "flex h-10 w-10 items-center justify-center rounded-xl transition-colors",
                    selected ? "bg-brand text-white" : "bg-slate-100 text-slate-600 group-hover:bg-emerald-50 group-hover:text-emerald-600",
                  )}
                >
                  <c.icon size={18} />
                </span>
                <span className="mt-3 text-sm font-semibold leading-snug text-slate-900">{c.title}</span>
                <span className="mt-0.5 line-clamp-2 text-xs text-slate-500">{c.desc}</span>
                <span className="mt-auto inline-flex items-center gap-1 pt-3 text-[11px] font-medium text-slate-500">
                  <Clock size={12} className="shrink-0 text-slate-400" />
                  {c.eta}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. Параметры */}
      <section className={cn(card, "p-4 sm:p-6")}>
        <SectionTitle n={2} title="Параметры заявки" hint={item.title} />
        <div className="space-y-5">
          <div>
            <span className="mb-1.5 block text-xs font-medium text-slate-600">{item.paramLabel}</span>
            <div role="radiogroup" aria-label={item.paramLabel} className="flex w-full flex-col gap-1 rounded-xl bg-slate-100 p-1 sm:inline-flex sm:w-auto sm:flex-row">
              {item.options.map((o, i) => (
                <button
                  key={o}
                  type="button"
                  role="radio"
                  aria-checked={optionIdx === i}
                  onClick={() => setOptionIdx(i)}
                  className={cn(
                    "h-10 rounded-lg px-4 text-sm font-medium transition-all active:scale-95 sm:h-9",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2",
                    optionIdx === i ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800",
                  )}
                >
                  {o}
                </button>
              ))}
            </div>
          </div>

          <Field label="Обоснование" hint="Увидит согласующий">
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
              placeholder="Зачем вам это нужно? Минимум 10 символов."
              className={cn(inputBase, "resize-none py-3 leading-relaxed")}
            />
          </Field>
        </div>
      </section>

      {/* 3. Цепочка согласования */}
      <section className={cn(card, "p-4 sm:p-6")}>
        <SectionTitle n={3} title="Цепочка согласования" hint="нажмите на этап, чтобы узнать подробнее" />
        <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center">
          {item.chain.map((s, i) => (
            <div key={s.title} className="flex min-w-0 flex-1 flex-col items-stretch gap-2 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={() => setChainIdx(i)}
                aria-pressed={chainIdx === i}
                className={cn(
                  "flex min-w-0 flex-1 items-center gap-3 rounded-2xl border p-3.5 text-left transition-all active:scale-[0.98]",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 focus-visible:ring-offset-2",
                  chainIdx === i ? "border-brand bg-emerald-50/50 ring-4 ring-brand/10" : "border-slate-200 bg-white hover:border-emerald-400",
                )}
              >
                <span
                  className={cn(
                    "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-colors",
                    chainIdx === i ? "bg-brand text-white" : "bg-slate-100 text-slate-600",
                  )}
                >
                  {i + 1}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-slate-900">{s.title}</span>
                  <span className="block truncate text-xs text-slate-500">{s.sub}</span>
                </span>
              </button>
              {i < item.chain.length - 1 && <ArrowRight size={16} className="mx-auto shrink-0 rotate-90 text-slate-300 sm:rotate-0" />}
            </div>
          ))}
        </div>

        <div
          key={`${item.id}-${chainIdx}`}
          className="mt-4 flex animate-fade-up flex-wrap items-center gap-x-3 gap-y-2 rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-600"
        >
          <span className="font-medium text-slate-900">{chainStep.title}:</span>
          <span className="min-w-0 flex-1 basis-48">{chainStep.details}</span>
          <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs font-medium text-slate-600 ring-1 ring-inset ring-slate-200">
            <Clock size={12} className="text-slate-400" />
            {chainStep.sla}
          </span>
        </div>
      </section>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
        <button
          type="button"
          disabled={!canSubmit}
          onClick={() => onSubmit({ item, option: item.options[optionIdx], reason: reason.trim() })}
          className={cn(btnPrimary, "w-full sm:w-auto")}
        >
          <Send size={16} />
          Отправить на согласование
        </button>
        <span className="text-center text-xs text-slate-500 sm:text-left">
          Ориентировочный срок: <span className="font-medium text-slate-700">{item.eta}</span>
        </span>
      </div>
    </div>
  );
}
