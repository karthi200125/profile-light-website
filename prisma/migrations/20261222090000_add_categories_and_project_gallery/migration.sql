BEGIN;
-- Create Category
CREATE TABLE IF NOT EXISTS "Category" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "coverImage" TEXT NOT NULL,
    "coverImageId" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Category_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "Category_slug_key" ON "Category"("slug");
CREATE INDEX IF NOT EXISTS "Category_slug_idx" ON "Category"("slug");
CREATE INDEX IF NOT EXISTS "Category_isActive_idx" ON "Category"("isActive");
CREATE INDEX IF NOT EXISTS "Category_displayOrder_idx" ON "Category"("displayOrder");

ALTER TABLE "Project" ADD COLUMN IF NOT EXISTS "categoryId" TEXT;

-- Only create legacy categories for projects that need a category.
INSERT INTO "Category" ("id", "name", "slug", "coverImage", "coverImageId", "displayOrder", "updatedAt")
SELECT DISTINCT 'legacy-' || lower("type"::text), initcap("type"::text), lower("type"::text),
    '/service-card-' || n || '.webp', 'local-' || n, n - 1, CURRENT_TIMESTAMP
FROM "Project"
CROSS JOIN LATERAL (SELECT CASE "type" WHEN 'RESIDENTIAL' THEN 1 WHEN 'COMMERCIAL' THEN 2 ELSE 3 END AS n) AS cover
WHERE "categoryId" IS NULL
ON CONFLICT ("slug") DO NOTHING;

UPDATE "Project" p SET "categoryId" = c."id"
FROM "Category" c
WHERE p."categoryId" IS NULL AND c."slug" = lower(p."type"::text);

ALTER TABLE "Project" ALTER COLUMN "categoryId" SET NOT NULL;
CREATE INDEX IF NOT EXISTS "Project_categoryId_idx" ON "Project"("categoryId");

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'Project_categoryId_fkey'
    ) THEN
        ALTER TABLE "Project"
        ADD CONSTRAINT "Project_categoryId_fkey"
        FOREIGN KEY ("categoryId") REFERENCES "Category"("id")
        ON DELETE RESTRICT ON UPDATE CASCADE;
    END IF;
END $$;

CREATE TABLE IF NOT EXISTS "ProjectImage" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "publicId" TEXT NOT NULL,
    "alt" TEXT,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ProjectImage_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "ProjectImage_projectId_idx" ON "ProjectImage"("projectId");
CREATE INDEX IF NOT EXISTS "ProjectImage_projectId_displayOrder_idx" ON "ProjectImage"("projectId", "displayOrder");

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'ProjectImage_projectId_fkey'
    ) THEN
        ALTER TABLE "ProjectImage"
        ADD CONSTRAINT "ProjectImage_projectId_fkey"
        FOREIGN KEY ("projectId") REFERENCES "Project"("id")
        ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;

COMMIT;
