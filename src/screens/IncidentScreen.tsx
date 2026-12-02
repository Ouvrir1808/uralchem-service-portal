import { useRef, useState } from "react";
import { ChevronDown, FileImage, Send, Sparkles, TriangleAlert, UploadCloud, X } from "lucide-react";
import { CURRENT_USER } from "../data";
import { Field, btnPrimary, btnSecondary, card, inputBase } from "../components/ui";
import { cn } from "../utils/cn";

export interface IncidentPayload {
  service: string;
  severity: string;
  description: string;
  attachments: number;
}

interface IncidentScreenProps {
  onSubmit: (payload: IncidentPayload) => void;
  onCancel: () => void;
}

const DEFAULT_DESCRIPTION =
  "При входе в 1С:ERP (площадка ПМУ) появляется ошибка авторизации: «Неверное имя пользователя или пароль», хотя данные корректны. Ошибка воспроизводится с 09:40 на двух рабочих станциях. Перезапуск клиента и повторный вход не помогли.";

const formatSize = (bytes: number) => (bytes > 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} МБ` : `${Math.max(1, Math.round(bytes / 1024))} КБ`);

export default function IncidentScreen({ onSubmit, onCancel }: IncidentScreenProps) {
  const [service, setService] = useState("1С");
  const [severity, setSeverity] = useState("Блокирует работу");
  const [description, setDescription] = useState(DEFAULT_DESCRIPTION);
  const [files, setFiles] = useState<{ name: string; size: number }[]>([]);
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const addFiles = (list: FileList | null) => {
    if (!list) return;
    setFiles((prev) => [...prev, ...Array.from(list).map((f) => ({ name: f.name, size: f.size }))]);
  };

  const canSubmit = description.trim().length > 0;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">Сообщить о сбое</h1>
        <p className="mt-1 text-sm text-slate-500">Опишите проблему — инженеры подключатся в течение 15 минут.</p>
      </div>

      {/* Алерт */}
      <div role="alert" className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3.5">
        <TriangleAlert size={16} className="mt-0.5 shrink-0 text-amber-600" />
        <p className="text-sm leading-relaxed text-amber-900">
          <span className="font-semibold">Внимание:</span> фиксируются задержки на сервере 1С площадки ПМУ. Мы уже чиним.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (canSubmit) onSubmit({ service, severity, description: description.trim(), attachments: files.length });
        }}
        className={cn(card, "space-y-5 p-4 sm:p-6")}
      >
        {/* Инфо-плашка */}
        <div className="flex items-start gap-3 rounded-xl border border-emerald-100 bg-emerald-50/70 px-4 py-3">
          <Sparkles size={16} className="mt-0.5 shrink-0 text-emerald-600" />
          <p className="text-sm text-emerald-900">
            Черновик предзаполнен на основе вашего диалога с ИИ-помощником. Проверьте данные перед отправкой.
          </p>
        </div>

        <Field label="Сотрудник">
          <input value={CURRENT_USER.name} disabled readOnly className={cn(inputBase, "h-11 sm:h-10")} />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Сервис">
            <div className="relative">
              <select value={service} onChange={(e) => setService(e.target.value)} className={cn(inputBase, "h-11 appearance-none pr-9 sm:h-10")}>
                <option>1С</option>
                <option>Почта</option>
                <option>Сеть</option>
              </select>
              <ChevronDown size={16} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
            </div>
          </Field>
          <Field label="Критичность">
            <div className="relative">
              <select value={severity} onChange={(e) => setSeverity(e.target.value)} className={cn(inputBase, "h-11 appearance-none pr-9 sm:h-10")}>
                <option>Блокирует работу</option>
                <option>Незначительно</option>
              </select>
              <ChevronDown size={16} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
            </div>
          </Field>
        </div>

        <Field label="Описание проблемы" hint={`${description.length} / 1000`}>
          <textarea
            value={description}
            maxLength={1000}
            onChange={(e) => setDescription(e.target.value)}
            rows={5}
            placeholder="Что произошло, когда и что вы уже пробовали сделать?"
            className={cn(inputBase, "resize-none py-3 leading-relaxed")}
          />
        </Field>

        {/* Drag-and-drop */}
        <div>
          <span className="mb-1.5 block text-xs font-medium text-slate-600">Скриншот или файл</span>
          <div
            role="button"
            tabIndex={0}
            onClick={() => fileRef.current?.click()}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                fileRef.current?.click();
              }
            }}
            onDragEnter={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              addFiles(e.dataTransfer.files);
            }}
            className={cn(
              "flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-4 py-6 text-center transition-all sm:px-6 sm:py-7",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 focus-visible:ring-offset-2",
              dragging ? "border-brand bg-emerald-50/80" : "border-slate-200 bg-slate-50/50 hover:border-emerald-400 hover:bg-emerald-50/40",
            )}
          >
            <input ref={fileRef} type="file" multiple accept="image/*,.pdf,.log,.txt" className="hidden" onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }} />
            <span className={cn("flex h-10 w-10 items-center justify-center rounded-xl transition-colors", dragging ? "bg-brand text-white" : "bg-white text-emerald-600 ring-1 ring-slate-200")}>
              <UploadCloud size={18} />
            </span>
            <p className="text-sm font-medium text-slate-800">
              {dragging ? "Отпустите, чтобы прикрепить" : "Перетащите скриншот сюда или нажмите, чтобы выбрать"}
            </p>
            <p className="text-xs text-slate-500">PNG, JPG, PDF или лог до 10 МБ</p>
          </div>

          {files.length > 0 && (
            <ul className="mt-3 flex flex-wrap gap-2">
              {files.map((f, i) => (
                <li
                  key={`${f.name}-${i}`}
                  className="flex animate-pop items-center gap-2 rounded-xl border border-slate-200 bg-white py-1.5 pl-2.5 pr-1.5 text-xs text-slate-700"
                >
                  <FileImage size={14} className="text-emerald-600" />
                  <span className="max-w-[140px] truncate font-medium sm:max-w-[200px]">{f.name}</span>
                  <span className="text-slate-400">{formatSize(f.size)}</span>
                  <button
                    type="button"
                    onClick={() => setFiles((prev) => prev.filter((_, idx) => idx !== i))}
                    aria-label={`Удалить ${f.name}`}
                    className="flex h-5 w-5 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
                  >
                    <X size={14} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:flex-wrap sm:items-center">
          <button type="submit" disabled={!canSubmit} className={cn(btnPrimary, "w-full sm:w-auto")}>
            <Send size={16} />
            Отправить в техподдержку
          </button>
          <button type="button" onClick={onCancel} className={cn(btnSecondary, "w-full sm:w-auto")}>
            Отмена
          </button>
          <span className="text-center text-xs text-slate-400 sm:ml-auto sm:text-left">Среднее время реакции — 12 минут</span>
        </div>
      </form>
    </div>
  );
}
