export const getInitials = (value: string) => {
  const initials = value
    .trim()
    .split(/\s+/)
    .map((item) => item[0].toUpperCase())
    .join("");
  return initials;
};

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
