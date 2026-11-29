/*
  Warnings:

  - You are about to drop the column `lastActivity` on the `Client` table. All the data in the column will be lost.
  - You are about to drop the column `linkedOrgId` on the `Client` table. All the data in the column will be lost.
  - You are about to drop the column `pendingApprovals` on the `Client` table. All the data in the column will be lost.
  - Added the required column `orgId` to the `Client` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "Client" DROP CONSTRAINT "Client_accountManagerId_fkey";

-- DropForeignKey
ALTER TABLE "Client" DROP CONSTRAINT "Client_linkedOrgId_fkey";

-- DropForeignKey
ALTER TABLE "Contact" DROP CONSTRAINT "Contact_orgId_fkey";

-- AlterTable
ALTER TABLE "Client" DROP COLUMN "lastActivity",
DROP COLUMN "linkedOrgId",
DROP COLUMN "pendingApprovals",
ADD COLUMN     "orgId" TEXT NOT NULL,
ALTER COLUMN "contractValue" DROP NOT NULL,
ALTER COLUMN "renewalDate" DROP NOT NULL,
ALTER COLUMN "summary" DROP NOT NULL;

-- CreateIndex
CREATE INDEX "Client_orgId_idx" ON "Client"("orgId");

-- AddForeignKey
ALTER TABLE "Client" ADD CONSTRAINT "Client_orgId_fkey" FOREIGN KEY ("orgId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Client" ADD CONSTRAINT "Client_accountManagerId_fkey" FOREIGN KEY ("accountManagerId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Contact" ADD CONSTRAINT "Contact_orgId_fkey" FOREIGN KEY ("orgId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;
