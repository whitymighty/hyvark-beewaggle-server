import { InjectQueue } from '@nestjs/bullmq';
import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Queue } from 'bullmq';
import { Repository } from 'typeorm';

import { EventPurpose } from '../../common/enums/event.enum';
import { SourceAuthService } from '../integrations/source-auth.service';
import { EventType } from './entities/event-type.entity';
import { NormalizedEvent } from './entities/normalized-event.entity';
import { IngestEventDto } from './dto/ingest-event.dto';

@Injectable()
export class EventsService {
  constructor(
    private readonly sourceAuth: SourceAuthService,
    @InjectRepository(NormalizedEvent)
    private readonly events: Repository<NormalizedEvent>,
    @InjectRepository(EventType)
    private readonly eventTypes: Repository<EventType>,
    @InjectQueue('events')
    private readonly eventsQueue: Queue,
  ) {}

  async ingest(rawToken: string | undefined, dto: IngestEventDto) {
    const auth = await this.sourceAuth.authenticate(rawToken);
    const existing = await this.events.findOne({
      where: {
        sourceId: auth.sourceId,
        idempotencyKey: dto.idempotencyKey,
      },
    });

    if (existing) {
      return {
        id: existing.id,
        duplicate: true,
      };
    }

    const eventType = await this.eventTypes.findOne({
      where: { key: dto.eventType, active: true },
    });

    const event = this.events.create({
      tenantId: auth.tenantId,
      sourceId: auth.sourceId,
      schemaVersion: dto.schemaVersion,
      idempotencyKey: dto.idempotencyKey,
      eventType: dto.eventType,
      purpose: eventType?.defaultPurpose ?? this.inferPurpose(dto.eventType),
      subjectType: dto.subjectType ?? null,
      subjectExternalId: dto.subjectExternalId ?? null,
      recipient: dto.recipient,
      eligibility: dto.eligibility ?? [],
      data: dto.data,
      metadata: dto.metadata ?? {},
      occurredAt: new Date(dto.occurredAt),
    });

    try {
      const saved = await this.events.save(event);
      await this.eventsQueue.add(
        'evaluate-rules',
        { eventId: saved.id },
        { jobId: `event-${saved.id}` },
      );

      return {
        id: saved.id,
        duplicate: false,
      };
    } catch (error) {
      if (this.isUniqueViolation(error)) {
        throw new ConflictException('Duplicate event');
      }

      throw error;
    }
  }

  findAll(params: {
    tenantId: string;
    sourceId?: string;
    eventType?: string;
    limit?: number;
    offset?: number;
  }) {
    return this.events.find({
      where: {
        tenantId: params.tenantId,
        ...(params.sourceId ? { sourceId: params.sourceId } : {}),
        ...(params.eventType ? { eventType: params.eventType } : {}),
      },
      order: { receivedAt: 'DESC' },
      take: Math.min(params.limit ?? 50, 100),
      skip: params.offset ?? 0,
    });
  }

  findEventTypes(params: {
    category?: string;
    active?: boolean;
    search?: string;
  }) {
    const search = params.search?.toLowerCase();

    return this.eventTypes
      .find({
        where: {
          ...(params.category ? { category: params.category } : {}),
          ...(params.active === undefined ? {} : { active: params.active }),
        },
        order: { key: 'ASC' },
      })
      .then((eventTypes) => {
        if (!search) {
          return eventTypes;
        }

        return eventTypes.filter((eventType) => {
          return (
            eventType.key.toLowerCase().includes(search) ||
            eventType.category.toLowerCase().includes(search)
          );
        });
      });
  }

  async findOne(id: string) {
    const event = await this.events.findOne({
      where: { id },
      relations: { deliveries: true },
    });

    if (!event) {
      throw new NotFoundException('Event not found');
    }

    return event;
  }

  private inferPurpose(eventType: string): EventPurpose {
    if (
      eventType.includes('cart.abandoned') ||
      eventType.includes('back_in_stock')
    ) {
      return EventPurpose.Marketing;
    }

    if (
      eventType.includes('low_stock') ||
      eventType.startsWith('marketplace.vendor')
    ) {
      return EventPurpose.Operational;
    }

    return EventPurpose.Transactional;
  }

  private isUniqueViolation(error: unknown): boolean {
    return (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === '23505'
    );
  }
}
