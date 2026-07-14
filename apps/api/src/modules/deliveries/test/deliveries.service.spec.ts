import { ChannelType } from '../../../common/enums/channel.enum';
import { DeliveryStatus } from '../../../common/enums/delivery.enum';
import { EligibilityStatus, EventPurpose } from '../../../common/enums/event.enum';
import { RuleStatus } from '../../../common/enums/rule.enum';
import { DeliveriesService } from '../deliveries.service';

describe('DeliveriesService', () => {
  function createService(overrides: Partial<Record<string, unknown>> = {}) {
    const event = {
      id: 'event_1',
      tenantId: 'tenant_1',
      sourceId: 'source_1',
      eventType: 'commerce.order.created',
      purpose: EventPurpose.Transactional,
      recipient: { externalId: 'customer_1', email: 'buyer@example.com' },
      eligibility: [],
      data: { order: { total: 100 } },
    };
    const rule = {
      id: 'rule_1',
      tenantId: 'tenant_1',
      sourceId: 'source_1',
      eventType: 'commerce.order.created',
      purpose: EventPurpose.Transactional,
      status: RuleStatus.Enabled,
      conditions: [],
      actions: [{ channelType: ChannelType.Email }],
      delaySeconds: 0,
      priority: 0,
      createdAt: new Date(),
    };
    const saveDelivery = jest.fn().mockImplementation((value) => ({
      id: 'delivery_1',
      ...value,
    }));

    const service = new DeliveriesService(
      {
        assertFeature: jest.fn().mockResolvedValue(undefined),
        assertLimit: jest.fn().mockResolvedValue(undefined),
        incrementUsage: jest.fn().mockResolvedValue(undefined),
        getAccess: jest.fn().mockResolvedValue({ usage: {} }),
      } as unknown as never,
      {
        sendMulticast: jest.fn(),
      } as unknown as never,
      {
        status: jest.fn(),
      } as unknown as never,
      ({
        findOne: jest.fn().mockResolvedValue(overrides.event ?? event),
      } as unknown as never),
      ({
        find: jest.fn().mockResolvedValue(overrides.rules ?? [rule]),
      } as unknown as never),
      ({
        findOne: jest.fn().mockResolvedValue(null),
      } as unknown as never),
      ({
        findOne: jest.fn().mockResolvedValue(null),
      } as unknown as never),
      ({
        create: jest.fn((value) => value),
        save: saveDelivery,
        find: jest.fn(),
        findOne: jest.fn(),
      } as unknown as never),
      {
        count: jest.fn(),
        create: jest.fn((value) => value),
        save: jest.fn(),
      } as unknown as never,
      { add: jest.fn() } as unknown as never,
      { add: jest.fn() } as unknown as never,
      { add: jest.fn() } as unknown as never,
    );

    return { service, saveDelivery };
  }

  it('creates deliveries for matching enabled rules', async () => {
    const { service, saveDelivery } = createService();

    await expect(service.evaluateEvent('event_1')).resolves.toEqual({
      created: 1,
    });
    expect(saveDelivery).toHaveBeenCalledWith(
      expect.objectContaining({
        channelType: ChannelType.Email,
        status: DeliveryStatus.Queued,
      }),
    );
  });

  it('does not create delivery when eligibility denies channel', async () => {
    const { service, saveDelivery } = createService({
      event: {
        id: 'event_1',
        tenantId: 'tenant_1',
        sourceId: 'source_1',
        eventType: 'commerce.order.created',
        purpose: EventPurpose.Transactional,
        recipient: { externalId: 'customer_1' },
        eligibility: [
          {
            channel: ChannelType.Email,
            purpose: EventPurpose.Transactional,
            status: EligibilityStatus.Denied,
          },
        ],
        data: {},
      },
    });

    await expect(service.evaluateEvent('event_1')).resolves.toEqual({
      created: 0,
    });
    expect(saveDelivery).not.toHaveBeenCalled();
  });
});
