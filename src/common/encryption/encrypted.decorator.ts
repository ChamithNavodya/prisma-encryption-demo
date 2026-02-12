import { EncryptionMetadata } from "./metadata.registry";

export function EncryptedField(config: {
  encryptedField: string;
  hashField?: string;
}) {
  return function (target: any, propertyKey: string) {
    const modelName = target.constructor.name;

    if (!EncryptionMetadata[modelName]) {
      EncryptionMetadata[modelName] = {};
    }

    EncryptionMetadata[modelName][propertyKey] = config;
  };
}
