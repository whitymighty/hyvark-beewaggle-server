import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddGlobalSourceIdentity1747055000000
  implements MigrationInterface
{
  name = 'AddGlobalSourceIdentity1747055000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      WITH ranked_sources AS (
        SELECT
          id,
          provider,
          "externalRef",
          row_number() OVER (
            PARTITION BY provider, "externalRef"
            ORDER BY
              CASE status WHEN 'active' THEN 0 ELSE 1 END,
              "lastSeenAt" DESC NULLS LAST,
              "createdAt" DESC,
              id
          ) AS duplicate_rank
        FROM sources
      )
      UPDATE sources source
      SET
        status = 'disconnected',
        "externalRef" = left(source."externalRef", 200) || '#duplicate-' || left(source.id::text, 8),
        metadata = source.metadata || jsonb_build_object(
          'duplicateIdentityCleanup',
          jsonb_build_object(
            'originalExternalRef', source."externalRef",
            'cleanedAt', now()
          )
        ),
        "disconnectedAt" = COALESCE(source."disconnectedAt", now()),
        "updatedAt" = now()
      FROM ranked_sources ranked
      WHERE source.id = ranked.id
        AND ranked.duplicate_rank > 1;
    `);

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
