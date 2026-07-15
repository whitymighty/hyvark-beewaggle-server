import { MigrationInterface, QueryRunner } from 'typeorm';

export class AllowManualDeliveries1747054000000 implements MigrationInterface {
  name = 'AllowManualDeliveries1747054000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE deliveries DROP CONSTRAINT IF EXISTS deliveries_event_id_fkey;
      ALTER TABLE deliveries DROP CONSTRAINT IF EXISTS deliveries_rule_id_fkey;
      ALTER TABLE deliveries ALTER COLUMN event_id DROP NOT NULL;
      ALTER TABLE deliveries ALTER COLUMN rule_id DROP NOT NULL;
      ALTER TABLE deliveries
        ADD CONSTRAINT deliveries_event_id_fkey
        FOREIGN KEY (event_id) REFERENCES normalized_events(id) ON DELETE SET NULL;
      ALTER TABLE deliveries
        ADD CONSTRAINT deliveries_rule_id_fkey
        FOREIGN KEY (rule_id) REFERENCES rules(id) ON DELETE SET NULL;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE deliveries DROP CONSTRAINT IF EXISTS deliveries_event_id_fkey;
      ALTER TABLE deliveries DROP CONSTRAINT IF EXISTS deliveries_rule_id_fkey;
      ALTER TABLE deliveries
        ADD CONSTRAINT deliveries_event_id_fkey
        FOREIGN KEY (event_id) REFERENCES normalized_events(id) ON DELETE CASCADE;
      ALTER TABLE deliveries
        ADD CONSTRAINT deliveries_rule_id_fkey
        FOREIGN KEY (rule_id) REFERENCES rules(id) ON DELETE CASCADE;
      ALTER TABLE deliveries ALTER COLUMN event_id SET NOT NULL;
      ALTER TABLE deliveries ALTER COLUMN rule_id SET NOT NULL;
    `);
  }
}
