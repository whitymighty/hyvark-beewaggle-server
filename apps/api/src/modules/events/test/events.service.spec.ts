import { ConflictException } from '@nestjs/common';

import { EventPurpose } from '../../../common/enums/event.enum';
import { EventsService } from '../events.service';

describe('EventsService', () => {
  const dto = {
    schemaVersion: '2026-05-01',
    idempotencyKey: 'source:event:1',
    eventType: 'commerce.order.created',
    occurredAt: '2026-05-12T10:00:00.000Z',
    recipient: { externalId: 'customer_1', email: 'buyer@example.com' },
    eligibility: [],
    data: { order: { number: '10045' } },
    metadata: {},
  };

  it('returns duplicate=true when idempotency key already exists', async () => {
    const service = new EventsService(
      { authenticate: jest.fn().mockResolvedValue({ tenantId: 't1', sourceId: 's1' }) } as unknown as never,
      ({
        findOne: jest.fn().mockResolvedValue({ id: 'event_1' }),
      } as unknown as never),
      { findOne: jest.fn() } as unknown as never,
      { add: jest.fn() } as unknown as never,
    );

    await expect(service.ingest('token', dto)).resolves.toEqual({
      id: 'event_1',
      duplicate: true,
    });
  });

  it('saves a new event and queues rule evaluation', async () => {
    const add = jest.fn();
    const save = jest.fn().mockResolvedValue({ id: 'event_2' });
    const create = jest.fn((value) => value);
    const service = new EventsService(
      { authenticate: jest.fn().mockResolvedValue({ tenantId: 't1', sourceId: 's1' }) } as unknown as never,
      ({
        findOne: jest.fn().mockResolvedValue(null),
        create,
        save,
      } as unknown as never),
      ({
        findOne: jest.fn().mockResolvedValue({
          defaultPurpose: EventPurpose.Transactional,
        }),
      } as unknown as never),
      { add } as unknown as never,
    );

    await expect(service.ingest('token', dto)).resolves.toEqual({
      id: 'event_2',
      duplicate: false,
    });
    expect(save).toHaveBeenCalledWith(
      expect.objectContaining({
        tenantId: 't1',
        sourceId: 's1',
        eventType: 'commerce.order.created',
      }),
    );
    expect(add).toHaveBeenCalledWith(
      'evaluate-rules',
      { eventId: 'event_2' },
      { jobId: 'event:event_2' },
    );
  });

  it('converts unique violations into conflict errors', async () => {
    const service = new EventsService(
      { authenticate: jest.fn().mockResolvedValue({ tenantId: 't1', sourceId: 's1' }) } as unknown as never,
      ({
        findOne: jest.fn().mockResolvedValue(null),
        create: jest.fn((value) => value),
        save: jest.fn().mockRejectedValue({ code: '23505' }),
      } as unknown as never),
      { findOne: jest.fn().mockResolvedValue(null) } as unknown as never,
      { add: jest.fn() } as unknown as never,
    );

    await expect(service.ingest('token', dto)).rejects.toBeInstanceOf(
      ConflictException,
    );
  });
});
