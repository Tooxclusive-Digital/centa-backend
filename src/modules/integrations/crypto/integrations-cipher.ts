import { Injectable } from '@nestjs/common';

import { IntegrationsConfig } from '../integrations.config';
import { TokenCipher } from './token-cipher';

/** The one TokenCipher for stored tokens, built when first needed. */
@Injectable()
export class IntegrationsCipher {
  private cipher: TokenCipher | null = null;

  constructor(private readonly config: IntegrationsConfig) {}

  private get instance() {
    if (!this.cipher) {
      const key = this.config.encryptionKey;
      if (!key) {
        throw new Error(
          'INTEGRATIONS_ENCRYPTION_KEY is not set, so tokens cannot be stored.',
        );
      }
      this.cipher = new TokenCipher(key);
    }
    return this.cipher;
  }

  get ready() {
    return Boolean(this.config.encryptionKey);
  }

  encrypt(value: string | null | undefined) {
    return value ? this.instance.encrypt(value) : null;
  }

  decrypt(value: string | null | undefined) {
    return value ? this.instance.decrypt(value) : null;
  }
}
