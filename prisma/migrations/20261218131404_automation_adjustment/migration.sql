/*
  Warnings:

  - You are about to drop the column `actionsSummary` on the `Automation` table. All the data in the column will be lost.
  - You are about to drop the column `failureCount` on the `Automation` table. All the data in the column will be lost.
  - You are about to drop the column `lastRun` on the `Automation` table. All the data in the column will be lost.
  - You are about to drop the column `successCount` on the `Automation` table. All the data in the column will be lost.
  - You are about to drop the column `triggerLabel` on the `Automation` table. All the data in the column will be lost.
  - You are about to drop the column `triggerType` on the `Automation` table. All the data in the column will be lost.
  - You are about to drop the `AutomationEdge` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `AutomationNode` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `AutomationSummary` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[automationId,eventId]` on the table `AutomationRun` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `actions` to the `Automation` table without a default value. This is not possible if the table is not empty.
  - Added the required column `conditions` to the `Automation` table without a default value. This is not possible if the table is not empty.
  - Added the required column `trigger` to the `Automation` table without a default value. This is not possible if the table is not empty.
  - Added the required column `eventId` to the `AutomationRun` table without a default value. This is not possible if the table is not empty.
  - Added the required column `steps` to the `AutomationRun` table without a default value. This is not possible if the table is not empty.
  - Changed the type of `startedAt` on the `AutomationRun` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- DropForeignKey
ALTER TABLE "AutomationEdge" DROP CONSTRAINT "AutomationEdge_automationId_fkey";

-- DropForeignKey
ALTER TABLE "AutomationEdge" DROP CONSTRAINT "AutomationEdge_orgId_fkey";

-- DropForeignKey
ALTER TABLE "AutomationNode" DROP CONSTRAINT "AutomationNode_automationId_fkey";

-- DropForeignKey
ALTER TABLE "AutomationNode" DROP CONSTRAINT "AutomationNode_orgId_fkey";

-- DropForeignKey
ALTER TABLE "AutomationSummary" DROP CONSTRAINT "AutomationSummary_orgId_fkey";

-- AlterTable
ALTER TABLE "Automation" DROP COLUMN "actionsSummary",
DROP COLUMN "failureCount",
DROP COLUMN "lastRun",
DROP COLUMN "successCount",
DROP COLUMN "triggerLabel",
DROP COLUMN "triggerType",
ADD COLUMN     "actions" JSONB NOT NULL,
ADD COLUMN     "conditions" JSONB NOT NULL,
ADD COLUMN     "trigger" TEXT NOT NULL,
ALTER COLUMN "description" DROP NOT NULL,
ALTER COLUMN "active" SET DEFAULT false;

-- AlterTable
ALTER TABLE "AutomationRun" ADD COLUMN     "error" TEXT,
ADD COLUMN     "eventId" TEXT NOT NULL,
ADD COLUMN     "finishedAt" TIMESTAMP(3),
ADD COLUMN     "steps" JSONB NOT NULL,
DROP COLUMN "startedAt",
ADD COLUMN     "startedAt" TIMESTAMP(3) NOT NULL;

-- DropTable
DROP TABLE "AutomationEdge";

-- DropTable
DROP TABLE "AutomationNode";

-- DropTable
DROP TABLE "AutomationSummary";

-- CreateIndex
CREATE INDEX "Automation_orgId_trigger_active_idx" ON "Automation"("orgId", "trigger", "active");

-- CreateIndex
CREATE UNIQUE INDEX "AutomationRun_automationId_eventId_key" ON "AutomationRun"("automationId", "eventId");

-- AddForeignKey
ALTER TABLE "AutomationRun" ADD CONSTRAINT "AutomationRun_automationId_fkey" FOREIGN KEY ("automationId") REFERENCES "Automation"("id") ON DELETE CASCADE ON UPDATE CASCADE;
