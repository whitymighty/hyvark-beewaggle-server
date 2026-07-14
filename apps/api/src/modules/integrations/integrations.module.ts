import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { SourceToken } from './entities/source-token.entity';
import { SourceAuthService } from './source-auth.service';

@Module({
  imports: [TypeOrmModule.forFeature([SourceToken])],
  providers: [SourceAuthService],
  exports: [TypeOrmModule, SourceAuthService],
})
export class IntegrationsModule {}
