import 'reflect-metadata';

import { AppDataSource } from '../data-source';
import { EventType } from '../../modules/events/entities/event-type.entity';
import { Feature } from '../../modules/subscriptions/entities/feature.entity';
import { Plan } from '../../modules/subscriptions/entities/plan.entity';
import { defaultEventTypes } from './default-event-types';
import { defaultFeatures } from './default-features';
import { defaultPlans } from './default-plans';
import { defaultPresets } from './default-presets';

async function seed() {
  await AppDataSource.initialize();

  const plans = AppDataSource.getRepository(Plan);
  const features = AppDataSource.getRepository(Feature);
  const eventTypes = AppDataSource.getRepository(EventType);
  const defaultFeatureKeys = defaultFeatures.map((feature) => feature.key);

  for (const feature of defaultFeatures) {
    const existing = await features.findOne({ where: { key: feature.key } });
    await features.save(
      features.create({
        id: existing?.id,
        key: feature.key,
        name: feature.name,
        category: feature.category,
        description: feature.description ?? null,
        active: true,
        metadata: existing?.metadata ?? {},
      }),
    );
  }

  await AppDataSource.query(
    'DELETE FROM plan_features WHERE feature_id IN (SELECT id FROM features WHERE key <> ALL($1))',
    [defaultFeatureKeys],
  );
  await features
    .createQueryBuilder()
    .delete()
    .where('key NOT IN (:...keys)', { keys: defaultFeatureKeys })
    .execute();

  for (const plan of defaultPlans) {
    const existing = await plans.findOne({
      where: { key: plan.key },
      relations: { selectedFeatures: true },
    });
    const selectedFeatures = await features.find({
      where: plan.featureKeys.map((key) => ({ key })),
    });

    await plans.save(
      plans.create({
        id: existing?.id,
        key: plan.key,
        name: plan.name,
        description: plan.description,
        selectedFeatures,
        limits: plan.limits,
        billingInterval: plan.billingInterval,
        visible: true,
        metadata: {},
      }),
    );
  }

  for (const eventType of defaultEventTypes) {
    const existing = await eventTypes.findOne({ where: { key: eventType.key } });
    await eventTypes.save(
      eventTypes.create({
        id: existing?.id,
        key: eventType.key,
        category: eventType.category,
        defaultPurpose: eventType.defaultPurpose,
        schemaVersion: '2026-05-01',
        schema: {},
        active: true,
      }),
    );
  }

  console.log(
    JSON.stringify(
      {
        features: defaultFeatures.length,
        plans: defaultPlans.length,
        eventTypes: defaultEventTypes.length,
        presets: defaultPresets.length,
      },
      null,
      2,
    ),
  );

  await AppDataSource.destroy();
}

void seed().catch(async (error) => {
  console.error(error);

  if (AppDataSource.isInitialized) {
    await AppDataSource.destroy();
  }

  process.exit(1);
});
