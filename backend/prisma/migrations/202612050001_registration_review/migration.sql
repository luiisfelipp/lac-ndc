CREATE TYPE "RegistrationStatus" AS ENUM ('PENDING','APPROVED','REJECTED');
CREATE TABLE "RegistrationRequest" (
 "id" UUID NOT NULL, "userId" UUID NOT NULL, "passwordHash" TEXT,
 "fullName" VARCHAR(120) NOT NULL, "country" VARCHAR(100) NOT NULL, "institution" VARCHAR(180) NOT NULL,
 "status" "RegistrationStatus" NOT NULL DEFAULT 'PENDING', "requestedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 "reviewedAt" TIMESTAMP(3), "reviewerId" UUID,
 CONSTRAINT "RegistrationRequest_pkey" PRIMARY KEY ("id"),
 CONSTRAINT "RegistrationRequest_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE,
 CONSTRAINT "RegistrationRequest_reviewerId_fkey" FOREIGN KEY ("reviewerId") REFERENCES "User"("id") ON DELETE SET NULL
);
CREATE UNIQUE INDEX "RegistrationRequest_userId_key" ON "RegistrationRequest"("userId");
CREATE INDEX "RegistrationRequest_status_requestedAt_idx" ON "RegistrationRequest"("status","requestedAt");
