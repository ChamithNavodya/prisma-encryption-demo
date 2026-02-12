-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "firstName_enc" TEXT NOT NULL,
    "email_enc" TEXT NOT NULL,
    "email_hash" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_hash_key" ON "User"("email_hash");
