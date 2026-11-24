-- CreateTable
CREATE TABLE "RegionalProfileChange" (
    "id" UUID NOT NULL,
    "profileCode" VARCHAR(2) NOT NULL,
    "revision" INTEGER NOT NULL,
    "before" JSONB NOT NULL,
    "after" JSONB NOT NULL,
    "reason" VARCHAR(3000) NOT NULL,
    "sourceNote" VARCHAR(2000) NOT NULL,
    "actorId" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RegionalProfileChange_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "RegionalProfileChange_actorId_idx" ON "RegionalProfileChange"("actorId");

-- CreateIndex
CREATE UNIQUE INDEX "RegionalProfileChange_profileCode_revision_key" ON "RegionalProfileChange"("profileCode", "revision");

-- AddForeignKey
ALTER TABLE "RegionalProfileChange" ADD CONSTRAINT "RegionalProfileChange_profileCode_fkey" FOREIGN KEY ("profileCode") REFERENCES "RegionalProfile"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RegionalProfileChange" ADD CONSTRAINT "RegionalProfileChange_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
