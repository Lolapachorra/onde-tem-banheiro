import { Bathroom } from 'src/domain/bathroom/entities/bathroom.entity';
import { BathroomGenderEnum } from 'src/domain/bathroom/enums/gender.enum';
import { OSMNode } from '../api/osm-bathrooms';

export class OsmBathroomMapper {
  static toDomain(osmNode: OSMNode): Bathroom {
    const tags = osmNode.tags || {};

    return Bathroom.restore({
      id: `osm:${osmNode.id}`,
      location: {
        lat: osmNode.lat,
        lng: osmNode.lon,
      },
      name: tags.name,
      address: this.mapAddress(tags),
      isPublic: this.mapIsPublic(tags.access),
      isAccessible: this.mapBoolean(tags.wheelchair),
      hasBabyChanging:
        this.mapBoolean(tags.changing_table) ||
        this.mapBoolean(tags['toilets:changing_table']),
      requiresPayment: tags.fee === 'yes',
      requiresKey: this.mapRequiresKey(tags),
      openingHours: tags.opening_hours,
      gender: this.mapGender(tags),
      level: tags.level,
      hasHandwashing: this.mapBoolean(tags['toilets:handwashing']),
      hasPaperSupplied:
        this.mapBoolean(tags['toilets:paper_supplied']) ||
        this.mapBoolean(tags.toilets_paper_supplied),
      hasSoap: this.mapBoolean(tags.soap),
      operator: tags.operator,
      source: 'osm',
      sourceId: osmNode.id.toString(),
      verifiedAt: undefined,
      contributedBy: undefined,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  private static mapIsPublic(access?: string): boolean | undefined {
    if (!access) return undefined;
    if (access === 'yes' || access === 'permissive') return true;
    if (access === 'customers' || access === 'destination') return false;
    if (access === 'private' || access === 'no') return false;
    if (access === 'centralkey') return true;
    return undefined;
  }

  private static mapRequiresKey(tags: any): boolean | undefined {
    if (tags.key === 'yes') return true;
    if (tags.locked === 'yes') return true;
    if (tags.access === 'centralkey') return true;
    if (tags.centralkey) return true;
    return undefined;
  }

  private static mapAddress(tags: any): string | undefined {
    const parts: string[] = [];

    if (tags['addr:street'] && tags['addr:housenumber']) {
      parts.push(`${tags['addr:street']}, ${tags['addr:housenumber']}`);
    } else if (tags['addr:street']) {
      parts.push(tags['addr:street']);
    }

    if (tags['addr:city']) {
      parts.push(tags['addr:city']);
    }

    if (tags['addr:state']) {
      parts.push(tags['addr:state']);
    }

    if (tags['addr:postcode']) {
      parts.push(tags['addr:postcode']);
    }

    return parts.length > 0 ? parts.join(' - ') : undefined;
  }

  private static mapBoolean(value?: string): boolean | undefined {
    if (value === 'yes' || value === 'designated') return true;
    if (value === 'no') return false;
    return undefined;
  }

  private static mapGender(tags: any): BathroomGenderEnum | undefined {
    if (tags.unisex === 'yes') return BathroomGenderEnum.UNISEX;
    if (tags.male === 'yes' && tags.female === 'yes')
      return BathroomGenderEnum.UNISEX;
    if (tags.male === 'yes') return BathroomGenderEnum.MALE;
    if (tags.female === 'yes') return BathroomGenderEnum.FEMALE;
    return undefined;
  }
}
