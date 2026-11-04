CREATE TYPE "Role" AS ENUM ('USER', 'ADMIN');
CREATE TABLE "User" (
 "id" UUID NOT NULL, "email" VARCHAR(254) NOT NULL, "passwordHash" TEXT NOT NULL,
 "role" "Role" NOT NULL DEFAULT 'USER', "fullName" VARCHAR(120) NOT NULL, "country" VARCHAR(100) NOT NULL,
 "position" VARCHAR(120) NOT NULL DEFAULT '', "institution" VARCHAR(180) NOT NULL DEFAULT '',
 "avatarUrl" VARCHAR(2048), "biography" VARCHAR(2000) NOT NULL DEFAULT '',
 "expertise" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[], "technologies" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
 "interests" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
 "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL,
 CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
CREATE TABLE "Session" (
 "id" UUID NOT NULL, "userId" UUID NOT NULL, "expiresAt" TIMESTAMP(3) NOT NULL,
 "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT "Session_pkey" PRIMARY KEY ("id"),
 CONSTRAINT "Session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "Session_userId_idx" ON "Session"("userId");
CREATE INDEX "Session_expiresAt_idx" ON "Session"("expiresAt");
