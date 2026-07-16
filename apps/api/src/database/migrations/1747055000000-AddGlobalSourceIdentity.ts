import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddGlobalSourceIdentity1747055000000
  implements MigrationInterface
{
  name = 'AddGlobalSourceIdentity1747055000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS idx_sources_provider_external_ref
      ON sources (provider, "externalRef");
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP INDEX IF EXISTS idx_sources_provider_external_ref;
    `);
  }
}
