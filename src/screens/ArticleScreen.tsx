import { useState } from "react";
import { BookOpen, CheckCircle2, ChevronRight, Check, Clock, Download, FileText, ShieldCheck, ThumbsDown, ThumbsUp, TriangleAlert, Users } from "lucide-react";
import type { Article, NavTarget } from "../data";
import { btnPrimary, btnSecondary, card } from "../components/ui";
import { cn } from "../utils/cn";

interface ArticleScreenProps {
  article: Article;
  related: Article[];
  onNavigate: (target: NavTarget) => void;
  onPrimaryAction: () => void;
  onRequestAccess: () => void;
}

export default function ArticleScreen({ article, related, onNavigate, onPrimaryAction, onRequestAccess }: ArticleScreenProps) {
  const [checked, setChecked] = useState<boolean[]>(() => article.steps.map(() => false));
  const [vote, setVote] = useState<"up" | "down" | null>(null);

  const done = checked.filter(Boolean).length;
  const progress = Math.round((done / article.steps.length) * 100);

  const toggle = (i: number) => setChecked((prev) => prev.map((v, idx) => (idx === i ? !v : v)));

  return (
    <div className="space-y-5">
      {/* Хлебные крошки */}
      <nav aria-label="Хлебные крошки" className="flex flex-wrap items-center gap-1.5 text-sm text-slate-500">
        <button
          type="button"
          onClick={() => onNavigate({ screen: "article", section: "all" })}
          className="rounded-md px-1 py-0.5 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
        >
          База знаний
        </button>
        <ChevronRight size={14} className="text-slate-300" />
        <span className="font-medium text-slate-900">{article.category}</span>
      </nav>

      {/* Метаданные */}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 font-medium text-emerald-700 ring-1 ring-inset ring-emerald-600/15">
          <CheckCircle2 size={14} />
          {article.actual}
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-1 font-medium text-slate-600">
          <Users size={14} className="text-slate-400" />
          Владелец: {article.owner}
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-1 font-medium text-slate-600">
          <FileText size={14} className="text-slate-400" />
          {article.regulation}
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-1 font-medium text-slate-600">
          <Clock size={14} className="text-slate-400" />
          {article.readTime}
        </span>
      </div>

      {/* Статья */}
      <article className={cn(card, "p-5 sm:p-8")}>
        <h1 className="text-[22px] font-semibold leading-tight tracking-tight text-slate-900 sm:text-[26px]">{article.title}</h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-[15px]">{article.intro}</p>

        <div className="mt-6 flex items-center gap-3 rounded-xl bg-slate-50 px-4 py-3">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200">
            <div className="h-full rounded-full bg-brand transition-all duration-500" style={{ width: `${progress}%` }} />
          </div>
          <span className="whitespace-nowrap text-xs font-medium text-slate-600">
            Выполнено {done} из {article.steps.length}
          </span>
        </div>

        <ol className="mt-6">
          {article.steps.map((s, i) => {
            const isDone = checked[i];
            const isLast = i === article.steps.length - 1;
            return (
              <li key={s.title} className="relative flex gap-3 pb-6 last:pb-0 sm:gap-4">
                {!isLast && (
                  <span
                    className={cn(
                      "absolute left-[15px] top-9 h-[calc(100%-2.25rem)] w-px transition-colors",
                      isDone ? "bg-brand/40" : "bg-slate-200",
                    )}
                  />
                )}
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={isDone}
                  aria-label={`Шаг ${i + 1}: ${s.title}`}
                  onClick={() => toggle(i)}
                  className={cn(
                    "relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-sm font-semibold transition-all active:scale-90",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 focus-visible:ring-offset-2",
                    isDone
                      ? "border-brand bg-brand text-white"
                      : "border-slate-200 bg-white text-slate-500 hover:border-brand hover:text-brand",
                  )}
                >
                  {isDone ? <Check size={16} strokeWidth={3} /> : i + 1}
                </button>
                <div className="min-w-0 flex-1 pt-1">
                  <h3 className={cn("text-[15px] font-semibold transition-colors", isDone ? "text-slate-500" : "text-slate-900")}>
                    {s.title}
                  </h3>
                  <p className="mt-1 break-words text-sm leading-relaxed text-slate-600">{s.text}</p>
                </div>
              </li>
            );
          })}
        </ol>

        <div className="mt-8 flex flex-col gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:flex-wrap sm:items-center">
          <button type="button" onClick={onPrimaryAction} className={cn(btnPrimary, "w-full sm:w-auto")}>
            <Download size={16} />
            {article.primaryLabel}
          </button>
          <button type="button" onClick={onRequestAccess} className={cn(btnSecondary, "w-full sm:w-auto")}>
            <ShieldCheck size={16} className="text-slate-500" />
            {article.secondaryLabel}
          </button>
        </div>
      </article>

      {/* Подсказка + обратная связь */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/60 p-4">
          <TriangleAlert size={16} className="mt-0.5 shrink-0 text-amber-600" />
          <div className="text-sm">
            <p className="font-medium text-slate-900">Не получается?</p>
            <p className="mt-0.5 text-slate-600">
              Опишите проблему —{" "}
              <button
                type="button"
                onClick={() => onNavigate({ screen: "incident" })}
                className="font-medium text-emerald-700 underline decoration-emerald-300 underline-offset-2 transition-colors hover:text-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
              >
                сообщить о сбое
              </button>
              .
            </p>
          </div>
        </div>
        <div className={cn(card, "flex items-center justify-between gap-3 p-4")}>
          <p className="text-sm font-medium text-slate-900">{vote ? "Спасибо за отзыв!" : "Статья была полезна?"}</p>
          <div className="flex gap-1.5">
            {(
              [
                ["up", ThumbsUp],
                ["down", ThumbsDown],
              ] as const
            ).map(([key, Icon]) => (
              <button
                key={key}
                type="button"
                onClick={() => setVote(key)}
                aria-label={key === "up" ? "Полезно" : "Не полезно"}
                aria-pressed={vote === key}
                className={cn(
                  "flex h-9 w-9 items-center justify-center rounded-lg border transition-all active:scale-90",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2",
                  vote === key
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                    : "border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-900",
                )}
              >
                <Icon size={16} />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Другие инструкции */}
      {related.length > 0 && (
        <section aria-label="Другие инструкции">
          <h2 className="mb-3 text-sm font-semibold text-slate-900">Другие инструкции</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {related.map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={() => onNavigate({ screen: "article", articleId: a.id })}
                className={cn(
                  card,
                  "group flex items-start gap-3 p-4 text-left transition-all hover:border-emerald-500 hover:shadow-md hover:shadow-emerald-900/5 active:scale-[0.99]",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 focus-visible:ring-offset-2",
                )}
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  <BookOpen size={16} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium leading-snug text-slate-900">{a.title}</span>
                  <span className="mt-0.5 block text-xs text-slate-500">
                    {a.category} · {a.readTime}
                  </span>
                </span>
                <ChevronRight size={16} className="mt-2 shrink-0 text-slate-300 transition-all group-hover:translate-x-0.5 group-hover:text-slate-500" />
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
