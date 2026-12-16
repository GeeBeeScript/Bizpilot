"use client";

import { useRef, useState } from "react";
import { CloudUpload } from "lucide-react";
import { Button } from "@/app/components/ui/button";
import { cn } from "@/lib/utils";
import { ALLOWED_DOCUMENT_TYPES, MAX_FILE_SIZE } from "@/lib/upload-validation";

/** Same list the server enforces, so the picker only offers files that will be accepted */
const ACCEPT = ALLOWED_DOCUMENT_TYPES.join(",");
const MAX_MB = MAX_FILE_SIZE / 1024 / 1024;

/** Drag-and-drop upload zone (§17.2, §31) with valid/invalid drag states */
export const UploadDropzone = ({
  onFiles,
  compact,
  disabled,
  disabledHint,
}: {
  onFiles: (files: File[]) => void;
  compact?: boolean;
  disabled?: boolean;
  disabledHint?: string;
}) => {
  const input = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState<"idle" | "valid" | "invalid">("idle");

  const check = (items: DataTransferItemList) =>
    Array.from(items).every((i) => i.kind === "file") ? "valid" : "invalid";

  return (
    <div
      aria-disabled={disabled}
      onDragEnter={(e) => {
        e.preventDefault();
        setDrag(disabled ? "invalid" : check(e.dataTransfer.items));
      }}
      onDragOver={(e) => e.preventDefault()}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setDrag("idle");
      }}
      onDrop={(e) => {
        e.preventDefault();
        const files = Array.from(e.dataTransfer.files);
        setDrag("idle");
        if (files.length && !disabled) onFiles(files);
      }}
      className={cn(
        "dot-grid relative flex flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed text-center transition-all duration-150",
        compact ? "px-4 py-6" : "px-6 py-10",
        drag === "idle" && "border-border bg-muted/30",
        drag === "valid" && "scale-[1.01] border-primary bg-primary/6",
        drag === "invalid" && "border-danger/60 bg-danger/5",
        disabled && drag === "idle" && "opacity-60",
      )}
    >
      <span
        className={cn(
          "grid size-11 place-items-center rounded-full transition-colors",
          drag === "valid"
            ? "bg-primary text-primary-foreground"
            : "glass text-primary-blue dark:text-info",
        )}
      >
        <CloudUpload className="size-5" aria-hidden />
      </span>
      <div>
        <p className="text-sm font-medium text-heading">
          {drag === "valid"
            ? "Drop to upload"
            : drag === "invalid"
              ? disabled
                ? (disabledHint ?? "Uploading is unavailable")
                : "Only files can be uploaded"
              : "Drag files here"}
        </p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {disabled && disabledHint
            ? disabledHint
            : `PDF, Word, Excel, CSV, text or images · up to ${MAX_MB} MB each`}
        </p>
      </div>
      <Button
        variant="outline"
        size="sm"
        disabled={disabled}
        onClick={() => input.current?.click()}
      >
        Browse files
      </Button>
      <input
        ref={input}
        type="file"
        multiple
        accept={ACCEPT}
        className="sr-only"
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          if (files.length) onFiles(files);
          e.target.value = "";
        }}
      />
    </div>
  );
};
