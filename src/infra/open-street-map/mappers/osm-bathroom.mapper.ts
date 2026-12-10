import { Bathroom } from '../../../domain/bathroom/entities/bathroom.entity';
import { BathroomSource } from '../../../domain/bathroom/enums/bathroom-source.enum';
import { BathroomGenderEnum } from '../../../domain/bathroom/enums/gender.enum';
import { OSMElement, OSMTags } from '../api/osm-bathrooms';

export class OsmBathroomMapper {
  /** `node/123`: ids do OSM só são únicos junto com o tipo. */
  static toSourceId(element: Pick<OSMElement, 'type' | 'id'>): string {
    return `${element.type}/${element.id}`;
  }

  /** Devolve null quando o elemento não tem coordenada. */
  static toDomain(element: OSMElement): Bathroom | null {
    const lat = element.lat ?? element.center?.lat;
    const lng = element.lon ?? element.center?.lon;
    if (lat === undefined || lng === undefined) return null;

    const tags = element.tags ?? {};

    // O id gerado aqui só vale para banheiros novos: o upsert mantém o id de quem já existe.
    return Bathroom.create({
      location: { lat, lng },
      name: tags.name,
      address: this.mapAddress(tags),
      isPublic: this.mapIsPublic(tags.access),
      isAccessible: this.mapBoolean(tags.wheelchair),
      hasBabyChanging: this.mapBoolean(tags.changing_table) ?? this.mapBoolean(tags['toilets:changing_table']),
      requiresPayment: this.mapBoolean(tags.fee),
      requiresKey: this.mapRequiresKey(tags),
      openingHours: tags.opening_hours,
      gender: this.mapGender(tags),
      level: tags.level,
      hasHandwashing: this.mapBoolean(tags['toilets:handwashing']),
      hasPaperSupplied: this.mapBoolean(tags['toilets:paper_supplied']) ?? this.mapBoolean(tags.toilets_paper_supplied),
      hasSoap: this.mapBoolean(tags.soap),
      operator: tags.operator,
      source: BathroomSource.OSM,
      sourceId: this.toSourceId(element),
    });
  }

  private static mapIsPublic(access?: string): boolean | undefined {
    if (!access) return undefined;
    if (access === 'yes' || access === 'permissive') return true;
    if (access === 'customers' || access === 'destination') return false;
    if (access === 'private' || access === 'no') return false;
    if (access === 'permit' || access === 'residents') return false;
    if (access === 'centralkey') return true;
    return undefined;
  }

  private static mapRequiresKey(tags: OSMTags): boolean | undefined {
    if (tags.key === 'yes') return true;
    if (tags.locked === 'yes') return true;
    if (tags.access === 'centralkey') return true;
    if (tags.centralkey) return true;
    return undefined;
  }

  private static mapAddress(tags: OSMTags): string | undefined {
    const parts: string[] = [];

    if (tags['addr:street'] && tags['addr:housenumber']) {
      parts.push(`${tags['addr:street']}, ${tags['addr:housenumber']}`);
    } else if (tags['addr:street']) {
      parts.push(tags['addr:street']);
    }

    if (tags['addr:city']) parts.push(tags['addr:city']);
    if (tags['addr:state']) parts.push(tags['addr:state']);
    if (tags['addr:postcode']) parts.push(tags['addr:postcode']);

    return parts.length > 0 ? parts.join(' - ') : undefined;
  }

  private static mapBoolean(value?: string): boolean | undefined {
    if (value === 'yes' || value === 'designated') return true;
    if (value === 'no') return false;
    return undefined;
  }

  private static mapGender(tags: OSMTags): BathroomGenderEnum | undefined {
    if (tags.unisex === 'yes') return BathroomGenderEnum.UNISEX;
    if (tags.male === 'yes' && tags.female === 'yes') return BathroomGenderEnum.UNISEX;
    if (tags.male === 'yes') return BathroomGenderEnum.MALE;
    if (tags.female === 'yes') return BathroomGenderEnum.FEMALE;
    return undefined;
  }
}
