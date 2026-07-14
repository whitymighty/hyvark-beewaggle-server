import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';

import { CreateFeatureDto } from './dto/create-feature.dto';
import { UpdateFeatureDto } from './dto/update-feature.dto';
import { SubscriptionsService } from './subscriptions.service';

@Controller('features')
export class FeaturesController {
  constructor(private readonly subscriptionsService: SubscriptionsService) {}

  @Post()
  create(@Body() dto: CreateFeatureDto) {
    return this.subscriptionsService.createFeature(dto);
  }

  @Get()
  findAll() {
    return this.subscriptionsService.findFeatures();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.subscriptionsService.findFeature(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateFeatureDto) {
    return this.subscriptionsService.updateFeature(id, dto);
  }

  @Delete(':id')
  delete(@Param('id') id: string) {
    return this.subscriptionsService.deleteFeature(id);
  }
}
