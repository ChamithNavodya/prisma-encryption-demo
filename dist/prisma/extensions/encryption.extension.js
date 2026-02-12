"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.withEncryption = withEncryption;
const encryption_service_1 = require("@/common/encryption/encryption.service");
const metadata_registry_1 = require("@/common/encryption/metadata.registry");
function withEncryption(prisma) {
    return prisma.$extends({
        query: {
            $allModels: {
                async create({ model, args, query }) {
                    processEncryption(model, args.data);
                    return query(args);
                },
                async update({ model, args, query }) {
                    processEncryption(model, args.data);
                    return query(args);
                },
            },
        },
    });
}
function processEncryption(model, data) {
    const metadata = metadata_registry_1.EncryptionMetadata[`${model}Entity`];
    if (!metadata || !data)
        return;
    for (const field in metadata) {
        if (data[field]) {
            const config = metadata[field];
            data[config.encryptedField] = encryption_service_1.EncryptionService.encrypt(data[field]);
            if (config.hashField) {
                data[config.hashField] = encryption_service_1.EncryptionService.generateSearchHash(data[field]);
            }
            delete data[field];
        }
    }
}
