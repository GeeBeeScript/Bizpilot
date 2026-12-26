/*
  Warnings:

  - The values [retrying] on the enum `AutomationRunStatus` will be removed. If these variants are still used in the database, this will fail.
  - You are about to drop the column `durationMs` on the `AutomationRun` table. All the data in the column will be lost.
  - You are about to drop the column `label` on the `AutomationRun` table. All the data in the column will be lost.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "AutomationRunStatus_new" AS ENUM ('success', 'failed', 'running', 'skipped');
ALTER TABLE "AutomationRun" ALTER COLUMN "status" TYPE "AutomationRunStatus_new" USING ("status"::text::"AutomationRunStatus_new");
ALTER TYPE "AutomationRunStatus" RENAME TO "AutomationRunStatus_old";
ALTER TYPE "AutomationRunStatus_new" RENAME TO "AutomationRunStatus";
DROP TYPE "public"."AutomationRunStatus_old";
COMMIT;

-- DropForeignKey
ALTER TABLE "Automation" DROP CONSTRAINT "Automation_orgId_fkey";

-- DropForeignKey
ALTER TABLE "AutomationRun" DROP CONSTRAINT "AutomationRun_orgId_fkey";

-- AlterTable
ALTER TABLE "AutomationRun" DROP COLUMN "durationMs",
DROP COLUMN "label",
ALTER COLUMN "startedAt" SET DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "Task" ADD COLUMN     "overdueFlaggedAt" TIMESTAMP(3);

-- DropEnum
DROP TYPE "AutomationNodeKind";

-- DropEnum
DROP TYPE "AutomationRunStepsState";

-- DropEnum
DROP TYPE "AutomationTriggerType";

-- CreateIndex
CREATE INDEX "AutomationRun_automationId_startedAt_idx" ON "AutomationRun"("automationId", "startedAt");

-- AddForeignKey
ALTER TABLE "Automation" ADD CONSTRAINT "Automation_orgId_fkey" FOREIGN KEY ("orgId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AutomationRun" ADD CONSTRAINT "AutomationRun_orgId_fkey" FOREIGN KEY ("orgId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;
