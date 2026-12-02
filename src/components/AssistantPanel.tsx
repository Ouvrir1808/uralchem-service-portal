import { useEffect, useRef, useState } from "react";
import { ArrowUp, ArrowUpRight, Paperclip, Sparkles, X } from "lucide-react";
import type { ChatMessage, NavTarget } from "../data";
import { cn } from "../utils/cn";

interface AssistantPanelProps {
  isOpen: boolean;
  onClose: () => void;
  messages: ChatMessage[];
  isTyping: boolean;
  onSend: (text: string) => void;
  onAttach: (fileName: string) => void;
  onNavigate: (target: NavTarget) => void;
}

export default function AssistantPanel({ isOpen, onClose, messages, isTyping, onSend, onAttach, onNavigate }: AssistantPanelProps) {
  const [value, setValue] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages, isTyping]);

  const submit = () => {
    const text = value.trim();
    if (!text) return;
    onSend(text);
    setValue("");
  };

  // Чипсы показываем только под последним ответом ассистента
  const lastChipsId = [...messages].reverse().find((m) => m.role === "assistant" && m.chips?.length)?.id;
  const canSend = value.trim().length > 0;

  return (
    <aside
      aria-label="ИИ-ассистент"
      className={cn(
        // < 1280px: выезжающая справа шторка (на смартфоне — на весь экран, на планшете — 380px)
        "fixed inset-y-0 right-0 z-50 flex h-dvh w-full flex-col border-l border-slate-200 bg-white shadow-2xl transition-[transform,visibility] md:w-[380px]",
        isOpen
          ? "spring-enter animate-in slide-in-from-right visible translate-x-0"
          : "ease-exit invisible translate-x-full",
        // ≥ 1280px: постоянная правая колонка
        "xl:visible xl:static xl:z-10 xl:h-auto xl:shrink-0 xl:translate-x-0 xl:shadow-none",
      )}
    >
      {/* Шапка ассистента */}
      <div className="flex h-16 shrink-0 items-center gap-3 border-b border-slate-200 pl-5 pr-3 xl:pr-5">
        <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-brand text-white shadow-sm shadow-emerald-600/20">
          <Sparkles size={16} />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-sm font-semibold text-slate-900">Ассистент Уралхим</h2>
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
            </span>
            Online
          </div>
        </div>
        <span className="hidden rounded-md bg-emerald-50 px-1.5 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-600/15 xl:inline-flex">
          AI
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Закрыть ассистента"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-500 transition-all hover:bg-slate-100 hover:text-slate-900 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 xl:hidden"
        >
          <X size={20} />
        </button>
      </div>

      {/* Сообщения */}
      <div ref={scrollRef} className="scroll-thin min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 pb-6 pt-5">
        <div className="flex items-center gap-3 text-[11px] font-medium text-slate-400">
          <span className="h-px flex-1 bg-slate-100" />
          Сегодня
          <span className="h-px flex-1 bg-slate-100" />
        </div>

        {messages.map((m) => (
          <div key={m.id} className={cn("flex animate-fade-up flex-col gap-2", m.role === "user" ? "items-end" : "items-start")}>
            <div
              className={cn(
                "max-w-[88%] whitespace-pre-line px-3.5 py-2.5 text-[13px] leading-relaxed",
                m.role === "user"
                  ? "rounded-2xl rounded-br-md bg-brand text-white shadow-sm shadow-emerald-600/20"
                  : "rounded-2xl rounded-bl-md border border-slate-200 bg-slate-50 text-slate-700",
              )}
            >
              {m.text}
            </div>

            {m.card && (
              <button
                type="button"
                onClick={() => onNavigate(m.card!.target)}
                className="group flex w-[88%] items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 text-left transition-all hover:border-brand hover:shadow-sm active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-semibold text-slate-900">{m.card.title}</span>
                  <span className="block truncate text-xs text-slate-500">{m.card.subtitle}</span>
                </span>
                <ArrowUpRight size={16} className="shrink-0 text-slate-300 transition-colors group-hover:text-brand" />
              </button>
            )}

            {m.role === "assistant" && m.chips && m.id === lastChipsId && (
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {m.chips.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => onSend(chip)}
                    className="rounded-full border border-emerald-200 bg-white px-3 py-1.5 text-xs font-medium text-emerald-700 transition-all hover:border-brand hover:bg-emerald-50 active:scale-95 active:bg-emerald-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}

        {isTyping && (
          <div className="flex animate-fade-up items-start">
            <div className="flex items-center gap-1 rounded-2xl rounded-bl-md border border-slate-200 bg-slate-50 px-4 py-3.5">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400"
                  style={{ animationDelay: `${i * 140}ms` }}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Плавающая строка ввода */}
      <div className="shrink-0 bg-gradient-to-t from-white via-white to-white/0 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-2">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
          className="flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-white p-1.5 pl-2 shadow-lg shadow-slate-900/5 transition-all focus-within:border-brand focus-within:ring-4 focus-within:ring-brand/10"
        >
          <input
            ref={fileRef}
            type="file"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) onAttach(f.name);
              e.target.value = "";
            }}
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-all hover:bg-slate-100 hover:text-slate-700 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
            aria-label="Прикрепить файл"
          >
            <Paperclip size={16} />
          </button>
          <input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Спросите что-нибудь…"
            className="min-w-0 flex-1 bg-transparent text-base text-slate-900 placeholder:text-slate-400 focus:outline-none sm:text-sm"
            aria-label="Сообщение ассистенту"
          />
          <button
            type="submit"
            disabled={!canSend}
            className={cn(
              "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white transition-all active:scale-90",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 focus-visible:ring-offset-2",
              canSend ? "bg-brand shadow-sm shadow-emerald-600/30 hover:bg-brand-hover" : "cursor-not-allowed bg-slate-200",
            )}
            aria-label="Отправить"
          >
            <ArrowUp size={16} strokeWidth={2.5} />
          </button>
        </form>
        <p className="mt-2 text-center text-[11px] text-slate-400">ИИ может ошибаться — проверяйте важные сведения</p>
      </div>
    </aside>
  );
}
