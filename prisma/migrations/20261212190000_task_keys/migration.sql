-- Task keys: Project.keyPrefix + Project.taskSeq, unique (projectId, key) on Task.
-- Hand-edited (created with --create-only semantics) to back-fill existing rows before the constraints apply.

-- 1. Add the columns; keyPrefix starts nullable so existing projects can be back-filled
ALTER TABLE "Project" ADD COLUMN "keyPrefix" TEXT;
ALTER TABLE "Project" ADD COLUMN "taskSeq" INTEGER NOT NULL DEFAULT 0;

-- 2. Back-fill keyPrefix with the same rule as toKeyPrefix(): initials of up to 3 words,
--    or the first 3 letters of a single-word name, or "PRJ"
UPDATE "Project" p SET "keyPrefix" = COALESCE(
  CASE
    WHEN length(i.initials) >= 2 THEN left(i.initials, 3)
    ELSE NULLIF(upper(left(regexp_replace(p."name", '[^A-Za-z]', '', 'g'), 3)), '')
  END,
  'PRJ'
)
FROM (
  SELECT "id", regexp_replace(initcap(regexp_replace("name", '[^A-Za-z]+', ' ', 'g')), '[^A-Z]', '', 'g') AS initials
  FROM "Project"
) i
WHERE i."id" = p."id";

ALTER TABLE "Project" ALTER COLUMN "keyPrefix" SET NOT NULL;

-- 3. Renumber existing tasks per project in creation order (replaces placeholder keys)
WITH numbered AS (
  SELECT t."id", ROW_NUMBER() OVER (PARTITION BY t."projectId" ORDER BY t."createdAt", t."id") AS n
  FROM "Task" t
)
UPDATE "Task" t
SET "key" = p."keyPrefix" || '-' || numbered.n
FROM numbered, "Project" p
WHERE t."id" = numbered."id" AND p."id" = t."projectId";

-- 4. Continue each project's sequence after its highest number
UPDATE "Project" p
SET "taskSeq" = (SELECT COUNT(*) FROM "Task" t WHERE t."projectId" = p."id");

-- 5. Enforce uniqueness per project
CREATE UNIQUE INDEX "Task_projectId_key_key" ON "Task"("projectId", "key");
