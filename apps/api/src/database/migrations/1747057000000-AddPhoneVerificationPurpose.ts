import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddPhoneVerificationPurpose1747057000000
  implements MigrationInterface
{
  name = 'AddPhoneVerificationPurpose1747057000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE phone_verifications
      ADD COLUMN IF NOT EXISTS purpose varchar(40) NOT NULL DEFAULT 'phone_verification';
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE phone_verifications
      DROP COLUMN IF EXISTS purpose;
    `);
  }
}
