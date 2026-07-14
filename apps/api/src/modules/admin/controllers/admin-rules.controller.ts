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
import { CreateRuleDto } from '../../rules/dto/create-rule.dto';
import { UpdateRuleDto } from '../../rules/dto/update-rule.dto';
import { RulesService } from '../../rules/rules.service';

@UseGuards(AdminTokenGuard)
@Controller('admin/rules')
export class AdminRulesController {
  constructor(private readonly rulesService: RulesService) {}

  @Post()
  create(@Body() dto: CreateRuleDto) {
    return this.rulesService.create(dto);
  }

  @Get()
  findAll(
    @Query('tenantId') tenantId: string,
    @Query('sourceId') sourceId?: string,
  ) {
    return this.rulesService.findAll(tenantId, sourceId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.rulesService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateRuleDto) {
    return this.rulesService.update(id, dto);
  }

  @Post(':id/enable')
  enable(@Param('id') id: string) {
    return this.rulesService.enable(id);
  }

  @Post(':id/disable')
  disable(@Param('id') id: string) {
    return this.rulesService.disable(id);
  }

  @Delete(':id')
  archive(@Param('id') id: string) {
    return this.rulesService.archive(id);
  }
}
