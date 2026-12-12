/*
  Warnings:

  - The values [late] on the enum `MileStoneStatus` will be removed. If these variants are still used in the database, this will fail.
  - You are about to drop the column `title` on the `Contact` table. All the data in the column will be lost.
  - You are about to drop the column `collaborators` on the `Project` table. All the data in the column will be lost.
  - You are about to drop the column `openTasks` on the `Project` table. All the data in the column will be lost.
  - You are about to drop the column `progress` on the `Project` table. All the data in the column will be lost.
  - Added the required column `priority` to the `Milestone` table without a default value. This is not possible if the table is not empty.
  - Changed the type of `date` on the `Milestone` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "MileStoneStatus_new" AS ENUM ('done', 'upcoming', 'awaiting_approval');
ALTER TABLE "Milestone" ALTER COLUMN "status" TYPE "MileStoneStatus_new" USING ("status"::text::"MileStoneStatus_new");
ALTER TYPE "MileStoneStatus" RENAME TO "MileStoneStatus_old";
ALTER TYPE "MileStoneStatus_new" RENAME TO "MileStoneStatus";
DROP TYPE "public"."MileStoneStatus_old";
COMMIT;

-- DropForeignKey
ALTER TABLE "Project" DROP CONSTRAINT "Project_clientId_fkey";

-- DropForeignKey
ALTER TABLE "Project" DROP CONSTRAINT "Project_orgId_fkey";

-- AlterTable
ALTER TABLE "Contact" DROP COLUMN "title";

-- AlterTable
ALTER TABLE "Milestone" ADD COLUMN     "priority" "Priority" NOT NULL,
DROP COLUMN "date",
ADD COLUMN     "date" TIMESTAMP(3) NOT NULL;

-- AlterTable
ALTER TABLE "Project" DROP COLUMN "collaborators",
DROP COLUMN "openTasks",
DROP COLUMN "progress";

-- CreateIndex
CREATE INDEX "Milestone_orgId_idx" ON "Milestone"("orgId");

-- CreateIndex
CREATE INDEX "Project_orgId_clientId_idx" ON "Project"("orgId", "clientId");

-- AddForeignKey
ALTER TABLE "Project" ADD CONSTRAINT "Project_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "Client"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Project" ADD CONSTRAINT "Project_orgId_fkey" FOREIGN KEY ("orgId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;
