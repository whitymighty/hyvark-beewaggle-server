import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddSmsChannel1747052000000 implements MigrationInterface {
  name = 'AddSmsChannel1747052000000';
  transaction = false;

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TYPE channel_type_enum ADD VALUE IF NOT EXISTS 'sms';
      ALTER TYPE channel_provider_enum ADD VALUE IF NOT EXISTS 'ooredoo_rest';
    `);
  }

  public async down(): Promise<void> {
    // PostgreSQL cannot remove enum values without recreating the enum type.
  }
}
