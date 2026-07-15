import {
  Body,
  Controller,
  Get,
  Headers,
  Param,
  Post,
  Query,
} from '@nestjs/common';

import { SourceAuthService } from '../integrations/source-auth.service';
import { CreateManualPushTaskDto } from './dto/create-manual-push-task.dto';
import { SendPushTaskDto } from './dto/send-push-task.dto';
import { DeliveriesService } from './deliveries.service';

@Controller('push-tasks')
export class PushTasksController {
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
    return this.deliveriesService.listPushTasks(
      auth.sourceId,
      limit ? Number(limit) : 25,
    );
  }

  @Post(':id/send')
  async send(
    @Headers('authorization') authorization: string | undefined,
    @Headers('x-beewaggle-source-token') sourceToken: string | undefined,
    @Param('id') id: string,
    @Body() dto: SendPushTaskDto,
  ) {
    const auth = await this.sourceAuth.authenticate(sourceToken ?? authorization);
    return this.deliveriesService.sendPushTask(
      id,
      auth.sourceId,
      dto.tokens,
      dto.metadata ?? {},
    );
  }

  @Post('manual')
  async createManual(
    @Headers('authorization') authorization: string | undefined,
    @Headers('x-beewaggle-source-token') sourceToken: string | undefined,
    @Body() dto: CreateManualPushTaskDto,
  ) {
    const auth = await this.sourceAuth.authenticate(sourceToken ?? authorization);
    return this.deliveriesService.createManualPushTask(
      auth.tenantId,
      auth.sourceId,
      dto,
    );
  }
}
