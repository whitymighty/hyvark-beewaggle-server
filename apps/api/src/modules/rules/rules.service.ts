import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { RuleStatus } from '../../common/enums/rule.enum';
import { EntitlementsService } from '../entitlements/entitlements.service';
import { CreateRuleDto } from './dto/create-rule.dto';
import { UpdateRuleDto } from './dto/update-rule.dto';
import { Rule } from './entities/rule.entity';

@Injectable()
export class RulesService {
  constructor(
    private readonly entitlements: EntitlementsService,
    @InjectRepository(Rule)
    private readonly rules: Repository<Rule>,
  ) {}

  async create(dto: CreateRuleDto) {
    const activeRules = await this.rules.count({
      where: { tenantId: dto.tenantId, status: RuleStatus.Enabled },
    });
    await this.entitlements.assertLimit(
      dto.tenantId,
      'limit.active_rules',
      activeRules,
    );

    if (dto.status === RuleStatus.Enabled) {
      await this.entitlements.assertLimit(
        dto.tenantId,
        'limit.active_rules',
        activeRules,
      );
    }

    return this.rules.save(
      this.rules.create({
        ...dto,
        sourceId: dto.sourceId ?? null,
        status: dto.status ?? RuleStatus.Disabled,
        conditions: dto.conditions ?? [],
        delaySeconds: dto.delaySeconds ?? 0,
        priority: dto.priority ?? 0,
        presetKey: dto.presetKey ?? null,
        metadata: dto.metadata ?? {},
      }),
    );
  }

  findAll(tenantId: string, sourceId?: string) {
    return this.rules.find({
      where: {
        tenantId,
        ...(sourceId ? { sourceId } : {}),
      },
      order: {
        createdAt: 'DESC',
      },
    });
  }

  async update(id: string, dto: UpdateRuleDto) {
    const rule = await this.findOne(id);

    if (rule.status !== RuleStatus.Enabled && dto.status === RuleStatus.Enabled) {
      const activeRules = await this.rules.count({
        where: { tenantId: rule.tenantId, status: RuleStatus.Enabled },
      });
      await this.entitlements.assertLimit(
        rule.tenantId,
        'limit.active_rules',
        activeRules,
      );
    }

    return this.rules.save({
      ...rule,
      ...dto,
    });
  }

  async findOne(id: string) {
    const rule = await this.rules.findOne({ where: { id } });

    if (!rule) {
      throw new NotFoundException('Rule not found');
    }

    return rule;
  }

  async enable(id: string) {
    return this.update(id, { status: RuleStatus.Enabled });
  }

  async disable(id: string) {
    return this.update(id, { status: RuleStatus.Disabled });
  }

  async archive(id: string) {
    return this.update(id, { status: RuleStatus.Archived });
  }
}
