import "server-only";
import { Prisma } from "@/app/generated/prisma/client";
import prisma from "@/lib/prisma";
import { embed } from "./embed";

export type SearchFilter =
  | { kind: "document" | "project" | "client"; id: string }
  | null;

export type Hit = {
  content: string;
  page: number | null;
  documentId: string;
  name: string;
  score: number;
};

/**
 * Vector search over indexed chunks: embed the question, then rank chunks by cosine
 * distance (`<=>`), served by the HNSW index. No session here: the caller has already
 * checked access and passes the org explicitly.
 */
export async function searchChunks({
  orgId,
  query,
  filter,
  limit = 6,
}: {
  orgId: string;
  query: string;
  filter: SearchFilter;
  limit?: number;
}): Promise<Hit[]> {
  const [vec] = await embed([query]);
  const v = JSON.stringify(vec);

  // Column names can't be parameters, so each filter is its own fixed fragment
  const scope =
    filter?.kind === "document"
      ? Prisma.sql`AND c."documentId" = ${filter.id}`
      : filter?.kind === "project"
        ? Prisma.sql`AND c."projectId" = ${filter.id}`
        : filter?.kind === "client"
          ? Prisma.sql`AND c."clientId" = ${filter.id}`
          : Prisma.empty;

  // ORDER BY the raw <=> expression (not the score alias) so Postgres uses the HNSW index
  return prisma.$queryRaw<Hit[]>`
    SELECT c.content, c.page, d.id AS "documentId", d.name,
           1 - (c.embedding <=> ${v}::vector) AS score
    FROM "DocumentChunk" c
    JOIN "DocumentItem" d ON d.id = c."documentId"
    WHERE c."orgId" = ${orgId} ${scope}
    ORDER BY c.embedding <=> ${v}::vector
    LIMIT ${limit}`;
}
