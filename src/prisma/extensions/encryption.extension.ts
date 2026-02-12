import { PrismaClient } from "@prisma/client";
import { EncryptionService } from "../../common/encryption/encryption.service";
import { EncryptionMetadata } from "../../common/encryption/metadata.registry";

export function withEncryption(prisma: PrismaClient) {
  return prisma.$extends({
    query: {
      $allModels: {
        async $allOperations({ model, operation, args, query }) {
          const _args = args as any;

          // 1. Process encryption for input data
          if (
            ["create", "update", "upsert", "createMany"].includes(operation) &&
            _args.data
          ) {
            processEncryption(model, _args.data);
          }

          // 2. Process encryption for WHERE clauses (search)
          if (
            [
              "findUnique",
              "findFirst",
              "findMany",
              "count",
              "update",
              "delete",
              "upsert",
            ].includes(operation) &&
            _args.where
          ) {
            processWhere(model, _args.where);
          }

          // 3. Execute query
          const result = await query(args);

          // 4. Process decryption and field stripping for output
          if (model && result) {
            processResult(model, result);
          }

          return result;
        },
      },
    },
  });
}

/**
 * Decrypts fields in-place and removes internal encryption/hash fields.
 * This is optimized for performance by combining operations in a single pass.
 */
function processResult(model: string, result: any) {
  const metadata =
    EncryptionMetadata[`${model}Entity`] || EncryptionMetadata[model];
  if (!metadata) return;

  const decryptItem = (item: any) => {
    if (!item || typeof item !== "object") return;

    for (const field in metadata) {
      const config = metadata[field];

      // Decrypt if the encrypted field exists
      if (item[config.encryptedField]) {
        try {
          item[field] = EncryptionService.decrypt(item[config.encryptedField]);
        } catch (e) {
          console.error(`Failed to decrypt field ${field} on ${model}:`, e);
        }
        // Remove the internal encrypted field
        delete item[config.encryptedField];
      }

      // Remove the search hash field if it exists
      if (config.hashField) {
        delete item[config.hashField];
      }
    }
  };

  if (Array.isArray(result)) {
    result.forEach(decryptItem);
  } else {
    decryptItem(result);
  }
}

function processEncryption(model: string | undefined, data: any) {
  if (!model || !data) return;
  const metadata =
    EncryptionMetadata[`${model}Entity`] || EncryptionMetadata[model];
  if (!metadata) return;

  if (Array.isArray(data)) {
    data.forEach((item) => processEncryption(model, item));
    return;
  }

  for (const field in metadata) {
    if (data[field]) {
      const config = metadata[field];
      data[config.encryptedField] = EncryptionService.encrypt(data[field]);

      if (config.hashField) {
        data[config.hashField] = EncryptionService.generateSearchHash(
          data[field],
        );
      }
      delete data[field];
    }
  }
}

function processWhere(model: string | undefined, where: any) {
  if (!model || !where) return;
  const metadata =
    EncryptionMetadata[`${model}Entity`] || EncryptionMetadata[model];
  if (!metadata) return;

  for (const key in where) {
    if (metadata[key]) {
      const config = metadata[key];
      if (config.hashField) {
        where[config.hashField] = EncryptionService.generateSearchHash(
          where[key],
        );
        delete where[key];
      }
    } else if (typeof where[key] === "object" && where[key] !== null) {
      processWhere(model, where[key]);
    }
  }
}
