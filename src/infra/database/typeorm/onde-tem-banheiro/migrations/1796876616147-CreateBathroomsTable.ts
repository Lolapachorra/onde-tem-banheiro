import { type MigrationInterface, type QueryRunner, Table, TableIndex, TableUnique } from 'typeorm';

export class CreateBathroomsTable1796876616147 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('CREATE EXTENSION IF NOT EXISTS postgis');

    await queryRunner.createTable(
      new Table({
        name: 'bathrooms',
        columns: [
          { name: 'id', type: 'uuid', isPrimary: true },
          { name: 'location', type: 'geography', spatialFeatureType: 'Point', srid: 4326, isNullable: false },
          { name: 'name', type: 'text', isNullable: true },
          { name: 'address', type: 'text', isNullable: true },
          { name: 'is_public', type: 'boolean', isNullable: true },
          { name: 'is_accessible', type: 'boolean', isNullable: true },
          { name: 'has_baby_changing', type: 'boolean', isNullable: true },
          { name: 'requires_payment', type: 'boolean', isNullable: true },
          { name: 'requires_key', type: 'boolean', isNullable: true },
          { name: 'opening_hours', type: 'text', isNullable: true },
          {
            name: 'gender',
            type: 'enum',
            enum: ['male', 'female', 'unisex', 'family'],
            enumName: 'bathroom_gender',
            isNullable: true,
          },
          { name: 'level', type: 'text', isNullable: true },
          { name: 'has_handwashing', type: 'boolean', isNullable: true },
          { name: 'has_paper_supplied', type: 'boolean', isNullable: true },
          { name: 'has_soap', type: 'boolean', isNullable: true },
          { name: 'operator', type: 'text', isNullable: true },
          {
            name: 'source',
            type: 'enum',
            enum: ['osm', 'user-contributed'],
            enumName: 'bathroom_source',
            isNullable: false,
          },
          { name: 'source_id', type: 'text', isNullable: true },
          { name: 'source_region', type: 'text', isNullable: true },
          { name: 'last_seen_at', type: 'timestamptz', isNullable: true },
          { name: 'verified_at', type: 'timestamptz', isNullable: true },
          { name: 'contributed_by', type: 'text', isNullable: true },
          { name: 'created_at', type: 'timestamptz', isNullable: false, default: 'now()' },
          { name: 'updated_at', type: 'timestamptz', isNullable: false, default: 'now()' },
          { name: 'deleted_at', type: 'timestamptz', isNullable: true },
        ],
        uniques: [new TableUnique({ name: 'uq_bathrooms_source_source_id', columnNames: ['source', 'source_id'] })],
        indices: [
          new TableIndex({ name: 'idx_bathrooms_location', columnNames: ['location'], isSpatial: true }),
          new TableIndex({ name: 'idx_bathrooms_source_region', columnNames: ['source', 'source_region'] }),
        ],
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('bathrooms');
    await queryRunner.query('DROP TYPE IF EXISTS "bathroom_gender"');
    await queryRunner.query('DROP TYPE IF EXISTS "bathroom_source"');
  }
}
