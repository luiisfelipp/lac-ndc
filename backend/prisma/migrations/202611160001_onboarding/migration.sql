-- CreateEnum
CREATE TYPE "TechnicalRole" AS ENUM ('NDC_ANALYST', 'STATION_OPERATOR', 'STATION_MANAGER');

-- CreateEnum
CREATE TYPE "EvidenceStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- CreateTable
CREATE TABLE "LearningPath" (
    "id" UUID NOT NULL,
    "slug" VARCHAR(120) NOT NULL,
    "title" VARCHAR(180) NOT NULL,
    "description" VARCHAR(3000) NOT NULL,
    "technicalRole" "TechnicalRole" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LearningPath_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LearningStep" (
    "id" UUID NOT NULL,
    "pathId" UUID NOT NULL,
    "position" INTEGER NOT NULL,
    "title" VARCHAR(180) NOT NULL,
    "objective" VARCHAR(3000) NOT NULL,
    "evidencePrompt" VARCHAR(3000) NOT NULL,
    "resourceUrl" VARCHAR(2048) NOT NULL,
    "accessNote" VARCHAR(500) NOT NULL,
    "reviewDays" INTEGER,

    CONSTRAINT "LearningStep_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LearningEnrollment" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "pathId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LearningEnrollment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LearningEvidence" (
    "id" UUID NOT NULL,
    "enrollmentId" UUID NOT NULL,
    "stepId" UUID NOT NULL,
    "evidence" VARCHAR(6000) NOT NULL,
    "status" "EvidenceStatus" NOT NULL DEFAULT 'PENDING',
    "feedback" VARCHAR(3000),
    "reviewerId" UUID,
    "submittedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reviewedAt" TIMESTAMP(3),

    CONSTRAINT "LearningEvidence_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "LearningPath_slug_key" ON "LearningPath"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "LearningStep_pathId_position_key" ON "LearningStep"("pathId", "position");

-- CreateIndex
CREATE INDEX "LearningEnrollment_pathId_idx" ON "LearningEnrollment"("pathId");

-- CreateIndex
CREATE UNIQUE INDEX "LearningEnrollment_userId_pathId_key" ON "LearningEnrollment"("userId", "pathId");

-- CreateIndex
CREATE INDEX "LearningEvidence_enrollmentId_stepId_idx" ON "LearningEvidence"("enrollmentId", "stepId");

-- CreateIndex
CREATE INDEX "LearningEvidence_status_submittedAt_idx" ON "LearningEvidence"("status", "submittedAt");

-- AddForeignKey
ALTER TABLE "LearningStep" ADD CONSTRAINT "LearningStep_pathId_fkey" FOREIGN KEY ("pathId") REFERENCES "LearningPath"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LearningEnrollment" ADD CONSTRAINT "LearningEnrollment_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LearningEnrollment" ADD CONSTRAINT "LearningEnrollment_pathId_fkey" FOREIGN KEY ("pathId") REFERENCES "LearningPath"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LearningEvidence" ADD CONSTRAINT "LearningEvidence_enrollmentId_fkey" FOREIGN KEY ("enrollmentId") REFERENCES "LearningEnrollment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LearningEvidence" ADD CONSTRAINT "LearningEvidence_stepId_fkey" FOREIGN KEY ("stepId") REFERENCES "LearningStep"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LearningEvidence" ADD CONSTRAINT "LearningEvidence_reviewerId_fkey" FOREIGN KEY ("reviewerId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
CREATE UNIQUE INDEX "LearningEvidence_pending_key" ON "LearningEvidence"("enrollmentId","stepId") WHERE "status" = 'PENDING';
