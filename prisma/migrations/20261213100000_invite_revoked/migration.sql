-- AlterEnum
ALTER TYPE "InvitationStatus" ADD VALUE 'revoked';

-- AlterTable
ALTER TABLE "Invitation" ADD COLUMN "message" TEXT;
