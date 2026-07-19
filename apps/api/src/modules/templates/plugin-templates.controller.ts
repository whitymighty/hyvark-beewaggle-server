import {
  Body,
  Controller,
  Get,
  Headers,
  Param,
  Patch,
} from '@nestjs/common';

import { SourceAuthService } from '../integrations/source-auth.service';
import { UpdateTemplateDto } from './dto/update-template.dto';
import { TemplatesService } from './templates.service';

@Controller('plugin/templates')
export class PluginTemplatesController {
  constructor(
    private readonly sourceAuth: SourceAuthService,
    private readonly templatesService: TemplatesService,
  ) {}

  @Get()
  async findAll(
    @Headers('authorization') authorization: string | undefined,
    @Headers('x-beewaggle-source-token') sourceToken: string | undefined,
  ) {
    const auth = await this.sourceAuth.authenticate(sourceToken ?? authorization);

    return this.templatesService.findPluginTemplates(auth.tenantId);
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
}
