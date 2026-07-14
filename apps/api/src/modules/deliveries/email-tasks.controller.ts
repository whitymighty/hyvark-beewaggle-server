import {
  Body,
  Controller,
  Get,
  Headers,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { IsIn, IsObject, IsOptional } from 'class-validator';

import { DeliveryStatus } from '../../common/enums/delivery.enum';
import { JsonObject } from '../../common/types/json-object.type';
import { SourceAuthService } from '../integrations/source-auth.service';
import { DeliveriesService } from './deliveries.service';

class EmailTaskResultDto {
  @IsIn([DeliveryStatus.Sent, DeliveryStatus.Failed])
  status: DeliveryStatus.Sent | DeliveryStatus.Failed;

  @IsOptional()
  @IsObject()
  metadata?: JsonObject;
}

@Controller('email-tasks')
export class EmailTasksController {
  constructor(
    private readonly sourceAuth: SourceAuthService,
    private readonly deliveriesService: DeliveriesService,
  ) {}

  @Get()
  async list(
    @Headers('authorization') authorization: string | undefined,
    @Headers('x-beewaggle-source-token') sourceToken: string | undefined,
    @Query('limit') limit?: string,
  ) {
    const auth = await this.sourceAuth.authenticate(sourceToken ?? authorization);
    return this.deliveriesService.listEmailTasks(
      auth.sourceId,
      limit ? Number(limit) : 25,
    );
  }

  @Post(':id/result')
  async result(
    @Headers('authorization') authorization: string | undefined,
    @Headers('x-beewaggle-source-token') sourceToken: string | undefined,
    @Param('id') id: string,
    @Body() dto: EmailTaskResultDto,
  ) {
    const auth = await this.sourceAuth.authenticate(sourceToken ?? authorization);
    return this.deliveriesService.markEmailTaskResult(
      id,
      auth.sourceId,
      dto.status,
      dto.metadata ?? {},
    );
  }
}
