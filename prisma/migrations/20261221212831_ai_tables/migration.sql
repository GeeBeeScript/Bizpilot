/*
  Warnings:

  - You are about to drop the `AICitation` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `AIScope` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `userId` to the `AIConversation` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "AICitation" DROP CONSTRAINT "AICitation_orgId_fkey";

-- DropForeignKey
ALTER TABLE "AIConversation" DROP CONSTRAINT "AIConversation_scopeId_fkey";

-- DropForeignKey
ALTER TABLE "AIScope" DROP CONSTRAINT "AIScope_orgId_fkey";

-- AlterTable
ALTER TABLE "AIConversation" ADD COLUMN     "scopeKind" "AIScopeKind",
ADD COLUMN     "userId" TEXT NOT NULL;

-- DropTable
DROP TABLE "AICitation";

-- DropTable
DROP TABLE "AIScope";

-- CreateTable
CREATE TABLE "AIMessage" (
    "id" TEXT NOT NULL,
    "aiConversationId" TEXT NOT NULL,
    "role" "Roles" NOT NULL,
    "content" JSONB NOT NULL,
    "citations" JSONB NOT NULL,
    "status" "AIMessageStatus" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AIMessage_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "AIConversation" ADD CONSTRAINT "AIConversation_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AIMessage" ADD CONSTRAINT "AIMessage_aiConversationId_fkey" FOREIGN KEY ("aiConversationId") REFERENCES "AIConversation"("id") ON DELETE CASCADE ON UPDATE CASCADE;
