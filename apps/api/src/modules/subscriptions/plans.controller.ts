import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';

import { CreatePlanDto } from './dto/create-plan.dto';
import { UpdatePlanDto } from './dto/update-plan.dto';
import { SubscriptionsService } from './subscriptions.service';

@Controller('plans')
export class PlansController {
  constructor(private readonly subscriptionsService: SubscriptionsService) {}

  @Post()
  create(@Body() dto: CreatePlanDto) {
    return this.subscriptionsService.createPlan(dto);
  }

  @Get()
  findAll() {
    return this.subscriptionsService.findPlans();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.subscriptionsService.findPlan(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdatePlanDto) {
    return this.subscriptionsService.updatePlan(id, dto);
  }

  @Delete(':id')
  delete(@Param('id') id: string) {
    return this.subscriptionsService.deletePlan(id);
  }
}
