-- AlterTable
ALTER TABLE "Item" ADD COLUMN "stock" INTEGER;

-- AlterTable
ALTER TABLE "OrderItem" ADD COLUMN "stockTaken" INTEGER NOT NULL DEFAULT 0;
