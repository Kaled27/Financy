-- CreateTable
CREATE TABLE "CategoryTransactionType" (
    "categoryId" TEXT NOT NULL,
    "type" TEXT NOT NULL,

    PRIMARY KEY ("categoryId", "type"),
    CONSTRAINT "CategoryTransactionType_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- Categorias existentes herdam os tipos das transações que já têm.
INSERT INTO "CategoryTransactionType" ("categoryId", "type")
SELECT DISTINCT "categoryId", "type" FROM "Transaction";

-- As que ainda não têm transações ficam liberadas para os dois tipos.
INSERT INTO "CategoryTransactionType" ("categoryId", "type")
SELECT c."id", t."type"
FROM "Category" c
CROSS JOIN (SELECT 'INCOME' AS "type" UNION ALL SELECT 'EXPENSE') t
WHERE NOT EXISTS (SELECT 1 FROM "CategoryTransactionType" ct WHERE ct."categoryId" = c."id");
