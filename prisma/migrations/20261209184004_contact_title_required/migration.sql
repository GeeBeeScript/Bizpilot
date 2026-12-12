/*
  Warnings:

  - Made the column `title` on table `Contact` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
UPDATE "Contact" SET "title" = 'Contact' WHERE "title" IS NULL; 

ALTER TABLE "Contact" ALTER COLUMN "title" SET NOT NULL;
