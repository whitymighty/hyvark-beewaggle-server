import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { EntitlementsService } from '../entitlements/entitlements.service';
import { CreateTemplateDto } from './dto/create-template.dto';
import { UpdateTemplateDto } from './dto/update-template.dto';
import { Template } from './entities/template.entity';

@Injectable()
export class TemplatesService {
  constructor(
    private readonly entitlements: EntitlementsService,
    @InjectRepository(Template)
    private readonly templates: Repository<Template>,
  ) {}

  async create(dto: CreateTemplateDto) {
    const existingTemplates = await this.templates.count({
      where: { tenantId: dto.tenantId },
    });
    await this.entitlements.assertLimit(
      dto.tenantId,
      'limit.templates',
      existingTemplates,
    );

    return this.templates.save(
      this.templates.create({
        ...dto,
        ruleId: dto.ruleId ?? null,
        locale: dto.locale ?? 'default',
        subject: dto.subject ?? null,
        htmlBody: dto.htmlBody ?? null,
        textBody: dto.textBody ?? null,
        title: dto.title ?? null,
        body: dto.body ?? null,
        payload: dto.payload ?? {},
        metadata: dto.metadata ?? {},
        active: dto.active ?? true,
      }),
    );
  }

  findAll(tenantId: string) {
    return this.templates.find({
      where: { tenantId },
      order: { createdAt: 'DESC' },
    });
  }

  async update(id: string, dto: UpdateTemplateDto) {
    const template = await this.findOne(id);

    return this.templates.save({
      ...template,
      ...dto,
    });
  }

  async findOne(id: string) {
    const template = await this.templates.findOne({ where: { id } });

    if (!template) {
      throw new NotFoundException('Template not found');
    }

    return template;
  }

  async deactivate(id: string) {
    const template = await this.findOne(id);

    return this.templates.save({
      ...template,
      active: false,
    });
  }
}
