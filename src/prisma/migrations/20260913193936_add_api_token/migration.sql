-- AlterTable
ALTER TABLE "User" ADD COLUMN     "apiTokenCreatedAt" TIMESTAMP(3),
ADD COLUMN     "apiTokenHash" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "User_apiTokenHash_key" ON "User"("apiTokenHash");

