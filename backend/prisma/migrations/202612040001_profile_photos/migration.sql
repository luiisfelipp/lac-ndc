CREATE TABLE "ProfilePhoto" (
    "userId" UUID NOT NULL,
    "content" BYTEA NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "ProfilePhoto_pkey" PRIMARY KEY ("userId"),
    CONSTRAINT "ProfilePhoto_content_size" CHECK (octet_length("content") BETWEEN 1 AND 65536)
);
ALTER TABLE "ProfilePhoto" ADD CONSTRAINT "ProfilePhoto_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
