import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddPlanFeatures1747051000000 implements MigrationInterface {
  name = 'AddPlanFeatures1747051000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS features (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        key varchar(120) NOT NULL UNIQUE,
        name varchar(160) NOT NULL,
        description text,
        category varchar(80) NOT NULL,
        active boolean NOT NULL DEFAULT true,
        metadata jsonb NOT NULL DEFAULT '{}',
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        "updatedAt" timestamptz NOT NULL DEFAULT now()
      );

      CREATE TABLE IF NOT EXISTS plan_features (
        plan_id uuid NOT NULL REFERENCES plans(id) ON DELETE CASCADE,
        feature_id uuid NOT NULL REFERENCES features(id) ON DELETE CASCADE,
        PRIMARY KEY (plan_id, feature_id)
      );

      ALTER TABLE plans DROP COLUMN IF EXISTS features;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE plans ADD COLUMN IF NOT EXISTS features jsonb NOT NULL DEFAULT '{}';
      DROP TABLE IF EXISTS plan_features;
      DROP TABLE IF EXISTS features;
    `);
  }
}
