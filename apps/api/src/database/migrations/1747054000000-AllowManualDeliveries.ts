import { MigrationInterface, QueryRunner } from 'typeorm';

export class AllowManualDeliveries1747054000000 implements MigrationInterface {
  name = 'AllowManualDeliveries1747054000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable('deliveries');
    const eventForeignKey = table?.foreignKeys.find((foreignKey) =>
      foreignKey.columnNames.includes('event_id'),
    );
    const ruleForeignKey = table?.foreignKeys.find((foreignKey) =>
      foreignKey.columnNames.includes('rule_id'),
    );

    if (eventForeignKey) {
      await queryRunner.dropForeignKey('deliveries', eventForeignKey);
    }

    if (ruleForeignKey) {
      await queryRunner.dropForeignKey('deliveries', ruleForeignKey);
    }

    await queryRunner.query(`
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
    const table = await queryRunner.getTable('deliveries');
    const eventForeignKey = table?.foreignKeys.find((foreignKey) =>
      foreignKey.columnNames.includes('event_id'),
    );
    const ruleForeignKey = table?.foreignKeys.find((foreignKey) =>
      foreignKey.columnNames.includes('rule_id'),
    );

    if (eventForeignKey) {
      await queryRunner.dropForeignKey('deliveries', eventForeignKey);
    }

    if (ruleForeignKey) {
      await queryRunner.dropForeignKey('deliveries', ruleForeignKey);
    }

    await queryRunner.query(`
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
