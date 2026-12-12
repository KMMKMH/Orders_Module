/*
  Warnings:

  - You are about to drop the column `customerId` on the `Mail` table. All the data in the column will be lost.
  - You are about to drop the column `orderId` on the `Mail` table. All the data in the column will be lost.
  - Added the required column `customerEmail` to the `Mail` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "Mail" DROP CONSTRAINT "Mail_customerId_fkey";

-- DropForeignKey
ALTER TABLE "Mail" DROP CONSTRAINT "Mail_orderId_fkey";

-- DropForeignKey
ALTER TABLE "PaymentService" DROP CONSTRAINT "PaymentService_orderId_fkey";

-- AlterTable
ALTER TABLE "Mail" DROP COLUMN "customerId",
DROP COLUMN "orderId",
ADD COLUMN     "customerEmail" TEXT NOT NULL;
