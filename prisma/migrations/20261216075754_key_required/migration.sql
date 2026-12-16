/*
  Warnings:

  - Made the column `key` on table `DocumentItem` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "DocumentItem" ALTER COLUMN "key" SET NOT NULL;
