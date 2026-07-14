import { Module } from '@nestjs/common';

import { EncryptionService } from './crypto/encryption.service';

@Module({
  providers: [EncryptionService],
  exports: [EncryptionService],
})
export class CommonModule {}
