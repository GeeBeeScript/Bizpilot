/*
  Warnings:

  - You are about to drop the column `clientName` on the `Task` table. All the data in the column will be lost.
  - You are about to drop the column `dependencies` on the `Task` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Task" DROP COLUMN "clientName",
DROP COLUMN "dependencies",
ALTER COLUMN "startDate" DROP NOT NULL,
ALTER COLUMN "dueDate" DROP NOT NULL,
ALTER COLUMN "comments" DROP NOT NULL,
ALTER COLUMN "attachments" DROP NOT NULL;
