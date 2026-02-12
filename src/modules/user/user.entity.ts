import { EncryptedField } from "../../common/encryption/encrypted.decorator";

export class UserEntity {
  @EncryptedField({ encryptedField: "firstName_enc" })
  firstName!: string;

  @EncryptedField({
    encryptedField: "email_enc",
    hashField: "email_hash",
  })
  email!: string;
}
