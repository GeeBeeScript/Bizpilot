/*
  Warnings:

  - The values [stoppped] on the enum `AIMessageStatus` will be removed. If these variants are still used in the database, this will fail.
  - Changed the type of `role` on the `AIMessage` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Added the required column `aiMessageId` to the `AIProposedAction` table without a default value. This is not possible if the table is not empty.
  - Added the required column `userId` to the `AIProposedAction` table without a default value. This is not possible if the table is not empty.
  - Changed the type of `fields` on the `AIProposedAction` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "AIMessageStatus_new" AS ENUM ('thinking', 'streaming', 'done', 'error', 'stopped');
ALTER TABLE "AIMessage" ALTER COLUMN "status" TYPE "AIMessageStatus_new" USING ("status"::text::"AIMessageStatus_new");
ALTER TYPE "AIMessageStatus" RENAME TO "AIMessageStatus_old";
ALTER TYPE "AIMessageStatus_new" RENAME TO "AIMessageStatus";
DROP TYPE "public"."AIMessageStatus_old";
COMMIT;

-- DropForeignKey
ALTER TABLE "AIConversation" DROP CONSTRAINT "AIConversation_orgId_fkey";

-- DropForeignKey
ALTER TABLE "AIProposedAction" DROP CONSTRAINT "AIProposedAction_orgId_fkey";

-- AlterTable
ALTER TABLE "AIMessage" DROP COLUMN "role",
ADD COLUMN     "role" "AIMessageRole" NOT NULL;

-- AlterTable
ALTER TABLE "AIProposedAction" ADD COLUMN     "aiMessageId" TEXT NOT NULL,
ADD COLUMN     "userId" TEXT NOT NULL,
DROP COLUMN "fields",
ADD COLUMN     "fields" JSONB NOT NULL;

-- CreateIndex
CREATE INDEX "AIConversation_orgId_userId_updatedAt_idx" ON "AIConversation"("orgId", "userId", "updatedAt");

-- AddForeignKey
ALTER TABLE "AIProposedAction" ADD CONSTRAINT "AIProposedAction_aiMessageId_fkey" FOREIGN KEY ("aiMessageId") REFERENCES "AIMessage"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AIProposedAction" ADD CONSTRAINT "AIProposedAction_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AIProposedAction" ADD CONSTRAINT "AIProposedAction_orgId_fkey" FOREIGN KEY ("orgId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AIConversation" ADD CONSTRAINT "AIConversation_orgId_fkey" FOREIGN KEY ("orgId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;
