import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddPhoneVerifications1747056000000
  implements MigrationInterface
{
  name = 'AddPhoneVerifications1747056000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TYPE phone_verification_status_enum AS ENUM ('pending', 'verified', 'failed', 'expired');

      CREATE TABLE phone_verifications (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
        source_id uuid NOT NULL REFERENCES sources(id) ON DELETE CASCADE,
        channel_connection_id uuid REFERENCES channel_connections(id) ON DELETE SET NULL,
        phone varchar(80) NOT NULL,
        purpose varchar(40) NOT NULL DEFAULT 'phone_verification',
        external_contact_id varchar(255),
        code_hash varchar(255) NOT NULL,
        code_salt varchar(80) NOT NULL,
        status phone_verification_status_enum NOT NULL DEFAULT 'pending',
        attempt_count int NOT NULL DEFAULT 0,
        max_attempts int NOT NULL DEFAULT 5,
        expires_at timestamptz NOT NULL,
        sent_at timestamptz,
        verified_at timestamptz,
        failed_at timestamptz,
        metadata jsonb NOT NULL DEFAULT '{}',
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now()
      );

      CREATE INDEX IDX_phone_verifications_contact
        ON phone_verifications (tenant_id, source_id, external_contact_id);

      CREATE INDEX IDX_phone_verifications_phone
        ON phone_verifications (tenant_id, source_id, phone);
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP INDEX IF EXISTS IDX_phone_verifications_phone;
      DROP INDEX IF EXISTS IDX_phone_verifications_contact;
      DROP TABLE IF EXISTS phone_verifications;
      DROP TYPE IF EXISTS phone_verification_status_enum;
    `);
  }
}
