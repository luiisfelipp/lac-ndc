CREATE TABLE "Ndc" (
 "id" UUID NOT NULL, "name" VARCHAR(180) NOT NULL, "country" VARCHAR(100) NOT NULL,
 "institution" VARCHAR(180) NOT NULL, "description" VARCHAR(3000) NOT NULL,
 "website" VARCHAR(2048), "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT "Ndc_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Ndc_name_country_key" ON "Ndc"("name", "country");
CREATE UNIQUE INDEX "Ndc_name_country_normalized_key" ON "Ndc"(lower(trim("name")), lower(trim("country")));
ALTER TABLE "User" ADD COLUMN "ndcId" UUID;
CREATE INDEX "User_ndcId_idx" ON "User"("ndcId");
ALTER TABLE "User" ADD CONSTRAINT "User_ndcId_fkey" FOREIGN KEY ("ndcId") REFERENCES "Ndc"("id") ON DELETE SET NULL ON UPDATE CASCADE;
