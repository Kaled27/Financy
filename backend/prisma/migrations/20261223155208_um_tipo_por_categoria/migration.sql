-- Uma categoria passa a ter um único tipo: fica o mais usado nas transações dela
-- (empate ou sem transações: EXPENSE). Nenhuma transação é alterada.
CREATE TABLE "new_CategoryTransactionType" (
    "categoryId" TEXT NOT NULL PRIMARY KEY,
    "type" TEXT NOT NULL,
    CONSTRAINT "CategoryTransactionType_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

INSERT INTO "new_CategoryTransactionType" ("categoryId", "type")
SELECT
    ct."categoryId",
    CASE
        WHEN COUNT(*) = 1 THEN MIN(ct."type")
        WHEN (SELECT COUNT(*) FROM "Transaction" t WHERE t."categoryId" = ct."categoryId" AND t."type" = 'INCOME')
           > (SELECT COUNT(*) FROM "Transaction" t WHERE t."categoryId" = ct."categoryId" AND t."type" = 'EXPENSE')
        THEN 'INCOME'
        ELSE 'EXPENSE'
    END
FROM "CategoryTransactionType" ct
GROUP BY ct."categoryId";

DROP TABLE "CategoryTransactionType";
ALTER TABLE "new_CategoryTransactionType" RENAME TO "CategoryTransactionType";
