"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EncryptedField = EncryptedField;
const metadata_registry_1 = require("./metadata.registry");
function EncryptedField(config) {
    return function (target, propertyKey) {
        const modelName = target.constructor.name;
        if (!metadata_registry_1.EncryptionMetadata[modelName]) {
            metadata_registry_1.EncryptionMetadata[modelName] = {};
        }
        metadata_registry_1.EncryptionMetadata[modelName][propertyKey] = config;
    };
}
