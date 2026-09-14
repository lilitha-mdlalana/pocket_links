-- DropIndex
DROP INDEX "Link_url_key";

-- CreateIndex
CREATE UNIQUE INDEX "Link_url_userId_key" ON "Link"("url", "userId");

