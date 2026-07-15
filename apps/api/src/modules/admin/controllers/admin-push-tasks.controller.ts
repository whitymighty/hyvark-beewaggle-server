import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { IsUUID } from 'class-validator';

import { AdminTokenGuard } from '../../auth/admin-token.guard';
import { CreateManualPushTaskDto } from '../../deliveries/dto/create-manual-push-task.dto';
import { DeliveriesService } from '../../deliveries/deliveries.service';

class CreateAdminManualPushTaskDto extends CreateManualPushTaskDto {
  @IsUUID()
  tenantId: string;

  @IsUUID()
  sourceId: string;
}

@UseGuards(AdminTokenGuard)
@Controller('admin/push-tasks')
export class AdminPushTasksController {
  constructor(private readonly deliveriesService: DeliveriesService) {}

  @Post('manual')
  createManual(@Body() dto: CreateAdminManualPushTaskDto) {
    return this.deliveriesService.createManualPushTask(
      dto.tenantId,
      dto.sourceId,
      dto,
    );
  }
}
