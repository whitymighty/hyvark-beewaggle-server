import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { IsIn, IsObject, IsOptional } from 'class-validator';

import { DeliveryStatus } from '../../../common/enums/delivery.enum';
import { JsonObject } from '../../../common/types/json-object.type';
import { AdminTokenGuard } from '../../auth/admin-token.guard';
import { DeliveriesService } from '../../deliveries/deliveries.service';

class AdminEmailTaskResultDto {
  @IsIn([DeliveryStatus.Sent, DeliveryStatus.Failed])
  status: DeliveryStatus.Sent | DeliveryStatus.Failed;

  @IsOptional()
  @IsObject()
  metadata?: JsonObject;
}

@UseGuards(AdminTokenGuard)
@Controller('admin/email-tasks')
export class AdminEmailTasksController {
  constructor(private readonly deliveriesService: DeliveriesService) {}

  @Get()
  list(
    @Query('tenantId') tenantId?: string,
    @Query('sourceId') sourceId?: string,
    @Query('status') status?: DeliveryStatus,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ) {
    return this.deliveriesService.listAdminEmailTasks({
      tenantId,
      sourceId,
      status,
      limit: limit ? Number(limit) : undefined,
      offset: offset ? Number(offset) : undefined,
    });
  }

  @Post(':id/result')
  result(@Param('id') id: string, @Body() dto: AdminEmailTaskResultDto) {
    return this.deliveriesService.markAdminEmailTaskResult(
      id,
      dto.status,
      dto.metadata ?? {},
    );
  }
}
