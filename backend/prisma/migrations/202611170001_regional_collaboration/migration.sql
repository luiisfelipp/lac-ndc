-- CreateEnum
CREATE TYPE "RegionalContributionKind" AS ENUM ('CORRECTION', 'NEED', 'OFFER', 'WORKSHOP');

-- CreateEnum
CREATE TYPE "RegionalReviewStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- CreateTable
CREATE TABLE "RegionalDataset" (
    "id" VARCHAR(100) NOT NULL,
    "metadata" JSONB NOT NULL,
    "importedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RegionalDataset_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RegionalProfile" (
    "code" VARCHAR(2) NOT NULL,
    "country" VARCHAR(100) NOT NULL,
    "description" VARCHAR(4000) NOT NULL,
    "ndcInstitution" VARCHAR(500),
    "institutions" JSONB NOT NULL,
    "facilities" JSONB NOT NULL,
    "reportedNeeds" JSONB NOT NULL,
    "context" JSONB NOT NULL,
    "sources" JSONB NOT NULL,
    "revision" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RegionalProfile_pkey" PRIMARY KEY ("code")
);

-- CreateTable
CREATE TABLE "RegionalContribution" (
    "id" UUID NOT NULL,
    "profileCode" VARCHAR(2),
    "kind" "RegionalContributionKind" NOT NULL,
    "theme" VARCHAR(40) NOT NULL,
    "content" VARCHAR(4000) NOT NULL,
    "changes" JSONB,
    "baseRevision" INTEGER,
    "status" "RegionalReviewStatus" NOT NULL DEFAULT 'PENDING',
    "authorId" UUID,
    "reviewerId" UUID,
    "feedback" VARCHAR(3000),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reviewedAt" TIMESTAMP(3),

    CONSTRAINT "RegionalContribution_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RegionalValidation" (
    "id" UUID NOT NULL,
    "profileCode" VARCHAR(2) NOT NULL,
    "revision" INTEGER NOT NULL,
    "note" VARCHAR(3000) NOT NULL,
    "validatorId" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RegionalValidation_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "RegionalProfile_country_key" ON "RegionalProfile"("country");

-- CreateIndex
CREATE INDEX "RegionalContribution_status_createdAt_idx" ON "RegionalContribution"("status", "createdAt");

-- CreateIndex
CREATE INDEX "RegionalContribution_profileCode_idx" ON "RegionalContribution"("profileCode");

-- CreateIndex
CREATE INDEX "RegionalContribution_authorId_idx" ON "RegionalContribution"("authorId");

-- CreateIndex
CREATE INDEX "RegionalContribution_reviewerId_idx" ON "RegionalContribution"("reviewerId");

-- CreateIndex
CREATE INDEX "RegionalValidation_profileCode_revision_idx" ON "RegionalValidation"("profileCode", "revision");

-- CreateIndex
CREATE INDEX "RegionalValidation_validatorId_idx" ON "RegionalValidation"("validatorId");

-- AddForeignKey
ALTER TABLE "RegionalContribution" ADD CONSTRAINT "RegionalContribution_profileCode_fkey" FOREIGN KEY ("profileCode") REFERENCES "RegionalProfile"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RegionalContribution" ADD CONSTRAINT "RegionalContribution_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RegionalContribution" ADD CONSTRAINT "RegionalContribution_reviewerId_fkey" FOREIGN KEY ("reviewerId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RegionalValidation" ADD CONSTRAINT "RegionalValidation_profileCode_fkey" FOREIGN KEY ("profileCode") REFERENCES "RegionalProfile"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RegionalValidation" ADD CONSTRAINT "RegionalValidation_validatorId_fkey" FOREIGN KEY ("validatorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
