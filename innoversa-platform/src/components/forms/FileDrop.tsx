"use client";
import { useRef, useState } from "react";
import { FileUp, X } from "lucide-react";
import { track } from "@/lib/client/tracking";

export type PickedFile = { name: string; size: number; type: string; file: File };

export const ACCEPT = {
  pdf: { mime: ["application/pdf"], magic: [[0x25, 0x50, 0x44, 0x46]] },
  xlsx: { mime: ["application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"], magic: [[0x50, 0x4b, 0x03, 0x04]] },
  docx: { mime: ["application/vnd.openxmlformats-officedocument.wordprocessingml.document"], magic: [[0x50, 0x4b, 0x03, 0x04]] },
  csv: { mime: ["text/csv", "application/vnd.ms-excel", "text/plain", ""], magic: [] },
  png: { mime: ["image/png"], magic: [[0x89, 0x50, 0x4e, 0x47]] },
  jpg: { mime: ["image/jpeg"], magic: [[0xff, 0xd8, 0xff]] },
  jpeg: { mime: ["image/jpeg"], magic: [[0xff, 0xd8, 0xff]] },
  webp: { mime: ["image/webp"], magic: [[0x52, 0x49, 0x46, 0x46]] },
} as const;
export const MAX_FILE_MB = 10;
export const MAX_FILES = 5;

/** Checks extension, size and file signature ("magic bytes") — content is never trusted by name alone. */
export async function validateFile(f: File): Promise<string | null> {
  const ext = f.name.split(".").pop()?.toLowerCase() ?? "";
  const rule = ACCEPT[ext as keyof typeof ACCEPT];
  if (!rule) return `${f.name}: формат не поддерживается (PDF, XLSX, CSV, DOCX, PNG, JPG, WEBP)`;
  if (f.size === 0) return `${f.name}: пустой файл`;
  if (f.size > MAX_FILE_MB * 1024 * 1024) return `${f.name}: размер больше ${MAX_FILE_MB} МБ`;
  if (rule.magic.length) {
    const head = new Uint8Array(await f.slice(0, 8).arrayBuffer());
    const ok = rule.magic.some((sig) => sig.every((b, i) => head[i] === b));
    if (!ok) return `${f.name}: содержимое не соответствует расширению`;
  }
  return null;
}

export function FileDrop({ files, onChange }: { files: PickedFile[]; onChange: (f: PickedFile[]) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  async function add(list: FileList | null) {
    if (!list) return;
    const errs: string[] = [];
    const next = [...files];
    for (const f of Array.from(list)) {
      if (next.length >= MAX_FILES) {
        errs.push(`Не более ${MAX_FILES} файлов`);
        break;
      }
      const err = await validateFile(f);
      if (err) errs.push(err);
      else if (!next.some((x) => x.name === f.name && x.size === f.size)) next.push({ name: f.name, size: f.size, type: f.type, file: f });
    }
    setErrors(errs);
    if (next.length !== files.length) {
      onChange(next);
      track("specification_selected", { fileCount: next.length });
    }
  }

  return (
    <div>
      <div
        className={`flex flex-col items-center justify-center gap-3 border-2 border-dashed px-6 py-10 text-center transition-colors ${over ? "border-accent bg-accent/5" : "border-steel-2 bg-paper"}`}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          void add(e.dataTransfer.files);
        }}
        data-testid="file-drop"
      >
        <FileUp size={28} aria-hidden="true" className="text-steel" />
        <p className="font-medium">Перетащите спецификацию или ведомость сюда</p>
        <p className="text-sm text-steel">
          PDF, XLSX, CSV, DOCX, изображения · до {MAX_FILE_MB} МБ · не более {MAX_FILES} файлов
        </p>
        <button type="button" className="btn btn-outline btn-sm" onClick={() => input.current?.click()}>
          Выбрать файлы
        </button>
        <input
          ref={input}
          type="file"
          multiple
          className="sr-only"
          accept=".pdf,.xlsx,.csv,.docx,.png,.jpg,.jpeg,.webp"
          aria-label="Загрузить спецификацию"
          onChange={(e) => {
            void add(e.target.files);
            e.target.value = "";
          }}
        />
      </div>
      {errors.length > 0 && (
        <ul className="mt-2 text-sm text-danger" role="alert">
          {errors.map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ul>
      )}
      {files.length > 0 && (
        <ul className="mt-3 divide-y divide-line border border-line bg-white" data-testid="file-list">
          {files.map((f, i) => (
            <li key={f.name + f.size} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
              <span className="truncate">
                {f.name} <span className="mono text-steel">· {(f.size / 1024).toFixed(0)} КБ</span>
              </span>
              <button type="button" className="flex h-9 w-9 shrink-0 items-center justify-center hover:bg-paper" aria-label={`Удалить ${f.name}`} onClick={() => onChange(files.filter((_, j) => j !== i))}>
                <X size={16} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <p className="field-hint mt-2">Демо-версия: файлы проверяются в браузере и не отправляются на сервер — в заявку попадают только имя, размер и тип.</p>
    </div>
  );
}
