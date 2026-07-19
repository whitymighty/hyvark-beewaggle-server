import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  Headers,
  Param,
  Patch,
  Post,
} from '@nestjs/common';

import { SourceAuthService } from '../integrations/source-auth.service';
import { CreateTemplateDto } from './dto/create-template.dto';
import { UpdateTemplateDto } from './dto/update-template.dto';
import { TemplatesService } from './templates.service';

@Controller('templates')
export class TemplatesController {
  constructor(
    private readonly sourceAuth: SourceAuthService,
    private readonly templatesService: TemplatesService,
  ) {}

  @Post()
  async create(
    @Headers('authorization') authorization: string | undefined,
    @Headers('x-beewaggle-source-token') sourceToken: string | undefined,
    @Body() dto: CreateTemplateDto,
  ) {
    const auth = await this.sourceAuth.authenticate(sourceToken ?? authorization);

    if (dto.tenantId !== auth.tenantId) {
      throw new ForbiddenException('Template tenant does not match source');
    }

    return this.templatesService.create(dto);
  }

  @Get()
  async findAll(
    @Headers('authorization') authorization: string | undefined,
    @Headers('x-beewaggle-source-token') sourceToken: string | undefined,
  ) {
    const auth = await this.sourceAuth.authenticate(sourceToken ?? authorization);

    return this.templatesService.findPluginTemplates(auth.tenantId);
  }

  @Patch(':id')
  async update(
    @Headers('authorization') authorization: string | undefined,
    @Headers('x-beewaggle-source-token') sourceToken: string | undefined,
    @Param('id') id: string,
    @Body() dto: UpdateTemplateDto,
  ) {
    const auth = await this.sourceAuth.authenticate(sourceToken ?? authorization);

    return this.templatesService.updatePluginTemplate(auth.tenantId, id, dto);
  }

  @Get(':id')
  async findOne(
    @Headers('authorization') authorization: string | undefined,
    @Headers('x-beewaggle-source-token') sourceToken: string | undefined,
    @Param('id') id: string,
  ) {
    const auth = await this.sourceAuth.authenticate(sourceToken ?? authorization);

    return this.templatesService.findPluginTemplate(auth.tenantId, id);
  }

  @Delete(':id')
  async deactivate(
    @Headers('authorization') authorization: string | undefined,
    @Headers('x-beewaggle-source-token') sourceToken: string | undefined,
    @Param('id') id: string,
  ) {
    const auth = await this.sourceAuth.authenticate(sourceToken ?? authorization);
    const template = await this.templatesService.findPluginTemplate(
      auth.tenantId,
      id,
    );

    return this.templatesService.deactivate(template.id);
  }
}
