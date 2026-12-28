import { ToneOptions } from "@/app/generated/prisma/enums";

export const getInitials = (value: string) => {
  const initials = value
    .trim()
    .split(/\s+/)
    .map((item) => item[0].toUpperCase())
    .join("");
  return initials;
};

export const getTone = () => {
  const toneOptions = Object.values(ToneOptions)
  const random = Math.round(Math.random() * 5)
  return toneOptions[random]
}

/**
 * Task-key prefix for a project name: initials of up to 3 words ("Customer portal" → "CP"),
 * or the first 3 letters of a single word ("Rebrand" → "REB"). Letters only; mirrors the
 * back-fill in the task_keys migration.
 */
export const toKeyPrefix = (name: string) => {
  const words = name.split(/[^A-Za-z]+/).filter(Boolean);
  if (words.length >= 2)
    return words
      .slice(0, 3)
      .map((w) => w[0].toUpperCase())
      .join("");
  return words[0]?.slice(0, 3).toUpperCase() || "PRJ";
};

export const safeName = (name: string) => {
  return (
    name
      .normalize("NFKD")
      .replace(/[^\w.\-]+/g, "_")
      .replace(/_+/g, "_")
      .replace(/^[._]+/, "")
      .slice(-80) || "file"
  );
};

/** 2_400_000 → "2.3 MB". Binary units (1 KB = 1024 B), one decimal below 10. */
export const formatBytes = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB"];
  let n = bytes / 1024;
  let i = 0;
  while (n >= 1024 && i < units.length - 1) {
    n /= 1024;
    i++;
  }
  return `${n < 10 ? n.toFixed(1) : Math.round(n)} ${units[i]}`;
};
