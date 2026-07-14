import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddManualGrantSubscriptionStatus1747053000000
  implements MigrationInterface
{
  name = 'AddManualGrantSubscriptionStatus1747053000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TYPE subscription_status_enum ADD VALUE IF NOT EXISTS 'manual_grant';
    `);
  }

  public async down(): Promise<void> {
    // PostgreSQL cannot remove enum values without recreating the enum type.
  }
}
