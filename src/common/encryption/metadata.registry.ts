export type FieldEncryptionConfig = {
  encryptedField: string;
  hashField?: string;
};

export const EncryptionMetadata: Record<
  string,
  Record<string, FieldEncryptionConfig>
> = {};
