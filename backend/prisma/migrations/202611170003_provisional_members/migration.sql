-- AlterTable
ALTER TABLE "User" ADD COLUMN     "importKey" VARCHAR(128),
ADD COLUMN     "importProvenance" JSONB,
ADD COLUMN     "isProvisional" BOOLEAN NOT NULL DEFAULT false,
ALTER COLUMN "email" DROP NOT NULL,
ALTER COLUMN "passwordHash" DROP NOT NULL;

-- AlterTable
ALTER TABLE "Ndc" ADD COLUMN     "importKey" VARCHAR(100),
ADD COLUMN     "isProvisional" BOOLEAN NOT NULL DEFAULT false;

-- CreateIndex
CREATE UNIQUE INDEX "User_importKey_key" ON "User"("importKey");

-- CreateIndex
CREATE UNIQUE INDEX "Ndc_importKey_key" ON "Ndc"("importKey");
