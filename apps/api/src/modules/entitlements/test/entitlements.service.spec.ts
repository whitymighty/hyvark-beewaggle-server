import { ForbiddenException } from '@nestjs/common';

import { SubscriptionStatus } from '../../../common/enums/subscription.enum';
import { EntitlementsService } from '../entitlements.service';

describe('EntitlementsService', () => {
  function serviceWithPlan(
    features: object,
    limits: object,
    usage = [],
    plan: object | null | undefined = undefined,
  ) {
    return new EntitlementsService(
      { get: jest.fn().mockReturnValue('subscription_based') } as unknown as never,
      { find: jest.fn().mockResolvedValue([]) } as unknown as never,
      ({
        findOne: jest.fn().mockResolvedValue({
          status: SubscriptionStatus.Active,
          plan:
            plan === undefined
              ? {
                  id: 'plan_1',
                  key: 'woo_pro',
                  name: 'Woo Pro',
                  selectedFeatures: Object.entries(features).map(
                    ([key, value]) => ({
                      key,
                      active: value,
                    }),
                  ),
                  limits,
                }
              : plan,
        }),
      } as unknown as never),
      {
        find: jest.fn().mockResolvedValue(usage),
        save: jest.fn(),
        create: jest.fn(),
      } as unknown as never,
    );
  }

  it('allows enabled features', async () => {
    const service = serviceWithPlan({ manual_push: true }, {});

    await expect(
      service.assertFeature('tenant_1', 'feature.manual_push'),
    ).resolves.toBeUndefined();
  });

  it('blocks disabled features', async () => {
    const service = serviceWithPlan({ manual_push: false }, {});

    await expect(
      service.assertFeature('tenant_1', 'feature.manual_push'),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('blocks reached limits', async () => {
    const service = serviceWithPlan({}, { active_rules: 1 });

    await expect(
      service.assertLimit('tenant_1', 'limit.active_rules', 1),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('treats null limits as unlimited', async () => {
    const service = serviceWithPlan({}, { active_rules: null });

    await expect(
      service.assertLimit('tenant_1', 'limit.active_rules', 999),
    ).resolves.toBeUndefined();
  });

  it('returns empty access when subscription plan is missing', async () => {
    const service = serviceWithPlan({}, {}, [], null);

    await expect(service.getAccess('tenant_1')).resolves.toMatchObject({
      plan: null,
      features: {},
      limits: {},
    });
  });
});
