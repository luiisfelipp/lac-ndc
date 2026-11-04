CREATE TYPE "Category" AS ENUM ('SEISMOLOGY','HYDROACOUSTICS','INFRASOUND','RADIONUCLIDE','SOFTWARE_IT','DATA_ANALYSIS','TRAINING','GENERAL');
CREATE TABLE "Post" (
 "id" UUID PRIMARY KEY,"title" VARCHAR(200) NOT NULL,"content" VARCHAR(20000) NOT NULL,"category" "Category" NOT NULL,
 "tags" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],"authorId" UUID NOT NULL,"createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 "updatedAt" TIMESTAMP(3) NOT NULL,"acceptedAnswerId" UUID UNIQUE,
 CONSTRAINT "Post_authorId_fkey" FOREIGN KEY("authorId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE TABLE "Comment" (
 "id" UUID PRIMARY KEY,"content" VARCHAR(10000) NOT NULL,"authorId" UUID NOT NULL,"postId" UUID NOT NULL,"parentId" UUID,
 "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT "Comment_authorId_fkey" FOREIGN KEY("authorId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
 CONSTRAINT "Comment_postId_fkey" FOREIGN KEY("postId") REFERENCES "Post"("id") ON DELETE CASCADE ON UPDATE CASCADE,
 CONSTRAINT "Comment_parentId_fkey" FOREIGN KEY("parentId") REFERENCES "Comment"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
ALTER TABLE "Post" ADD CONSTRAINT "Post_acceptedAnswerId_fkey" FOREIGN KEY("acceptedAnswerId") REFERENCES "Comment"("id") ON DELETE SET NULL ON UPDATE CASCADE;
CREATE TABLE "PostLike"("postId" UUID NOT NULL,"userId" UUID NOT NULL,PRIMARY KEY("postId","userId"),
 CONSTRAINT "PostLike_postId_fkey" FOREIGN KEY("postId") REFERENCES "Post"("id") ON DELETE CASCADE ON UPDATE CASCADE,
 CONSTRAINT "PostLike_userId_fkey" FOREIGN KEY("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE);
CREATE INDEX "Post_createdAt_idx" ON "Post"("createdAt");
CREATE INDEX "Post_category_idx" ON "Post"("category");
CREATE INDEX "Post_authorId_idx" ON "Post"("authorId");
CREATE INDEX "Post_tags_idx" ON "Post" USING GIN("tags");
CREATE INDEX "Comment_postId_createdAt_idx" ON "Comment"("postId","createdAt");
CREATE INDEX "Comment_authorId_idx" ON "Comment"("authorId");
CREATE INDEX "Comment_parentId_idx" ON "Comment"("parentId");
CREATE INDEX "PostLike_userId_idx" ON "PostLike"("userId");
