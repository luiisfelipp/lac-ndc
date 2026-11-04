CREATE TYPE "TrainingMode" AS ENUM ('ONSITE','ONLINE','HYBRID');
CREATE TABLE "Training"(
 "id" UUID PRIMARY KEY,"title" VARCHAR(200) NOT NULL,"description" VARCHAR(10000) NOT NULL,
 "startsAt" TIMESTAMPTZ(3) NOT NULL,"timeSpecified" BOOLEAN NOT NULL DEFAULT false,"mode" "TrainingMode" NOT NULL,
 "institution" VARCHAR(180) NOT NULL,"registrationUrl" VARCHAR(2048),"creatorId" UUID NOT NULL,
 "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,"updatedAt" TIMESTAMP(3) NOT NULL,
 CONSTRAINT "Training_creatorId_fkey" FOREIGN KEY("creatorId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "Training_startsAt_idx" ON "Training"("startsAt");
CREATE INDEX "Training_creatorId_idx" ON "Training"("creatorId");
