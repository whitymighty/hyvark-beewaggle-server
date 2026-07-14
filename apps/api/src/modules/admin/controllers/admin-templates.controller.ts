import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';

import { AdminTokenGuard } from '../../auth/admin-token.guard';
import { CreateTemplateDto } from '../../templates/dto/create-template.dto';
import { UpdateTemplateDto } from '../../templates/dto/update-template.dto';
import { TemplatesService } from '../../templates/templates.service';

@UseGuards(AdminTokenGuard)
@Controller('admin/templates')
export class AdminTemplatesController {
  constructor(private readonly templatesService: TemplatesService) {}

  @Post()
  create(@Body() dto: CreateTemplateDto) {
    return this.templatesService.create(dto);
  }

  @Get()
  findAll(@Query('tenantId') tenantId: string) {
    return this.templatesService.findAll(tenantId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.templatesService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateTemplateDto) {
    return this.templatesService.update(id, dto);
  }

  @Delete(':id')
  deactivate(@Param('id') id: string) {
    return this.templatesService.deactivate(id);
  }
}
