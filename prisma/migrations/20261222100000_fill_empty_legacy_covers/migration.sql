UPDATE "Category" c
SET "coverImage" = '/service-card-' || v.n || '.webp',
    "coverImageId" = 'local-' || v.n,
    "updatedAt" = CURRENT_TIMESTAMP
FROM (VALUES ('legacy-residential', 1), ('legacy-commercial', 2), ('legacy-retail', 3)) AS v(id, n)
WHERE c.id = v.id AND c."coverImage" = '' AND c."coverImageId" = '';
