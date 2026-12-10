import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  Index,
  type Point,
  PrimaryColumn,
  Unique,
  UpdateDateColumn,
} from 'typeorm';
import { BathroomSource } from '../../../../../domain/bathroom/enums/bathroom-source.enum';
import { BathroomGenderEnum } from '../../../../../domain/bathroom/enums/gender.enum';

@Entity({ name: 'bathrooms' })
@Unique('uq_bathrooms_source_source_id', ['source', 'sourceId'])
@Index('idx_bathrooms_source_region', ['source', 'sourceRegion'])
export class BathroomTypeormEntity {
  @PrimaryColumn({ type: 'uuid' })
  id!: string;

  @Index('idx_bathrooms_location', { spatial: true })
  @Column({ type: 'geography', spatialFeatureType: 'Point', srid: 4326 })
  location!: Point;

  @Column({ type: 'text', nullable: true })
  name!: string | null;

  @Column({ type: 'text', nullable: true })
  address!: string | null;

  @Column({ name: 'is_public', type: 'boolean', nullable: true })
  isPublic!: boolean | null;

  @Column({ name: 'is_accessible', type: 'boolean', nullable: true })
  isAccessible!: boolean | null;

  @Column({ name: 'has_baby_changing', type: 'boolean', nullable: true })
  hasBabyChanging!: boolean | null;

  @Column({ name: 'requires_payment', type: 'boolean', nullable: true })
  requiresPayment!: boolean | null;

  @Column({ name: 'requires_key', type: 'boolean', nullable: true })
  requiresKey!: boolean | null;

  @Column({ name: 'opening_hours', type: 'text', nullable: true })
  openingHours!: string | null;

  @Column({ type: 'enum', enum: BathroomGenderEnum, enumName: 'bathroom_gender', nullable: true })
  gender!: BathroomGenderEnum | null;

  @Column({ type: 'text', nullable: true })
  level!: string | null;

  @Column({ name: 'has_handwashing', type: 'boolean', nullable: true })
  hasHandwashing!: boolean | null;

  @Column({ name: 'has_paper_supplied', type: 'boolean', nullable: true })
  hasPaperSupplied!: boolean | null;

  @Column({ name: 'has_soap', type: 'boolean', nullable: true })
  hasSoap!: boolean | null;

  @Column({ type: 'text', nullable: true })
  operator!: string | null;

  @Column({ type: 'enum', enum: BathroomSource, enumName: 'bathroom_source' })
  source!: BathroomSource;

  /** Ex.: `node/123`. Nulo para contribuições de usuários. */
  @Column({ name: 'source_id', type: 'text', nullable: true })
  sourceId!: string | null;

  /** UF de onde a importação trouxe o banheiro (ex.: `BR-SP`). */
  @Column({ name: 'source_region', type: 'text', nullable: true })
  sourceRegion!: string | null;

  /** Última importação bem-sucedida em que o banheiro apareceu. */
  @Column({ name: 'last_seen_at', type: 'timestamptz', nullable: true })
  lastSeenAt!: Date | null;

  @Column({ name: 'verified_at', type: 'timestamptz', nullable: true })
  verifiedAt!: Date | null;

  @Column({ name: 'contributed_by', type: 'text', nullable: true })
  contributedBy!: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;

  @DeleteDateColumn({ name: 'deleted_at', type: 'timestamptz', nullable: true })
  deletedAt!: Date | null;
}
