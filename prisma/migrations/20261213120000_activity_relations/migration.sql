-- DropForeignKey
ALTER TABLE "ActiviyItem" DROP CONSTRAINT "ActiviyItem_orgId_fkey";

-- AlterTable
ALTER TABLE "ActiviyItem" DROP COLUMN "actor",
DROP COLUMN "timestamp",
ADD COLUMN     "actorId" TEXT,
ADD COLUMN     "projectId" TEXT;

-- CreateIndex
CREATE INDEX "ActiviyItem_orgId_createdAt_idx" ON "ActiviyItem"("orgId", "createdAt");

-- AddForeignKey
ALTER TABLE "ActiviyItem" ADD CONSTRAINT "ActiviyItem_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ActiviyItem" ADD CONSTRAINT "ActiviyItem_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "Client"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ActiviyItem" ADD CONSTRAINT "ActiviyItem_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ActiviyItem" ADD CONSTRAINT "ActiviyItem_orgId_fkey" FOREIGN KEY ("orgId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

