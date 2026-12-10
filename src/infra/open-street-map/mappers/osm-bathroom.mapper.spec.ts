import { BathroomSource } from '../../../domain/bathroom/enums/bathroom-source.enum';
import { BathroomGenderEnum } from '../../../domain/bathroom/enums/gender.enum';
import type { OSMTags } from '../api/osm-bathrooms';
import { OsmBathroomMapper } from './osm-bathroom.mapper';

describe('OsmBathroomMapper', () => {
  it('usa lat/lon de um node e prefixa o sourceId com o tipo', () => {
    const bathroom = OsmBathroomMapper.toDomain({
      type: 'node',
      id: 123,
      lat: -23.5,
      lon: -46.6,
      tags: { amenity: 'toilets' },
    });

    expect(bathroom?.location).toEqual({ lat: -23.5, lng: -46.6 });
    expect(bathroom?.sourceId).toBe('node/123');
    expect(bathroom?.source).toBe(BathroomSource.OSM);
  });

  it('usa o center de um way', () => {
    const bathroom = OsmBathroomMapper.toDomain({
      type: 'way',
      id: 123,
      center: { lat: -19.86, lon: -43.97 },
      tags: { amenity: 'toilets' },
    });

    expect(bathroom?.location).toEqual({ lat: -19.86, lng: -43.97 });
    expect(bathroom?.sourceId).toBe('way/123');
  });

  it('descarta elementos sem coordenada', () => {
    expect(OsmBathroomMapper.toDomain({ type: 'relation', id: 1, tags: {} })).toBeNull();
  });

  it('mantém o "não tem" quando a tag alternativa está ausente', () => {
    const bathroom = OsmBathroomMapper.toDomain({
      type: 'node',
      id: 1,
      lat: 0,
      lon: 0,
      tags: { changing_table: 'no', 'toilets:paper_supplied': 'no' },
    });

    expect(bathroom?.hasBabyChanging).toBe(false);
    expect(bathroom?.hasPaperSupplied).toBe(false);
  });

  it('não transforma "fee" ausente em gratuito', () => {
    const semTag = OsmBathroomMapper.toDomain({
      type: 'node',
      id: 1,
      lat: 0,
      lon: 0,
      tags: {},
    });
    const gratuito = OsmBathroomMapper.toDomain({
      type: 'node',
      id: 2,
      lat: 0,
      lon: 0,
      tags: { fee: 'no' },
    });

    expect(semTag?.requiresPayment).toBeUndefined();
    expect(gratuito?.requiresPayment).toBe(false);
  });

  const withTags = (tags: OSMTags) => OsmBathroomMapper.toDomain({ type: 'node', id: 1, lat: 0, lon: 0, tags })!;

  it('gera um id novo (UUID) a cada conversão', () => {
    const a = withTags({});
    const b = withTags({});

    expect(a.id).toMatch(/^[0-9a-f-]{36}$/);
    expect(a.id).not.toBe(b.id);
  });

  it.each<[string, OSMTags, BathroomGenderEnum | undefined]>([
    ['unisex=yes', { unisex: 'yes' }, BathroomGenderEnum.UNISEX],
    ['male=yes e female=yes', { male: 'yes', female: 'yes' }, BathroomGenderEnum.UNISEX],
    ['só male=yes', { male: 'yes' }, BathroomGenderEnum.MALE],
    ['só female=yes', { female: 'yes' }, BathroomGenderEnum.FEMALE],
    ['sem tag de gênero', {}, undefined],
  ])('gênero: %s', (_, tags, expected) => {
    expect(withTags(tags).gender).toBe(expected);
  });

  it.each<[string | undefined, boolean | undefined]>([
    ['yes', true],
    ['permissive', true],
    ['centralkey', true],
    ['customers', false],
    ['destination', false],
    ['private', false],
    ['no', false],
    ['permit', false],
    ['residents', false],
    ['unknown', undefined],
    [undefined, undefined],
  ])('access=%s → isPublic=%s', (access, expected) => {
    expect(withTags({ access }).isPublic).toBe(expected);
  });

  it.each<[string, OSMTags]>([
    ['key=yes', { key: 'yes' }],
    ['locked=yes', { locked: 'yes' }],
    ['access=centralkey', { access: 'centralkey' }],
    ['centralkey preenchido', { centralkey: 'eurokey' }],
  ])('exige chave com %s', (_, tags) => {
    expect(withTags(tags).requiresKey).toBe(true);
  });

  it('não diz que dispensa chave quando não há tag sobre isso', () => {
    expect(withTags({}).requiresKey).toBeUndefined();
  });

  it('acessibilidade: wheelchair=designated conta como acessível', () => {
    expect(withTags({ wheelchair: 'designated' }).isAccessible).toBe(true);
    expect(withTags({ wheelchair: 'no' }).isAccessible).toBe(false);
  });

  it('monta o endereço com rua, número, cidade, estado e CEP', () => {
    const bathroom = withTags({
      'addr:street': 'Avenida Paulista',
      'addr:housenumber': '1578',
      'addr:city': 'São Paulo',
      'addr:state': 'SP',
      'addr:postcode': '01310-200',
    });

    expect(bathroom.address).toBe('Avenida Paulista, 1578 - São Paulo - SP - 01310-200');
  });

  it('monta o endereço só com o que existe e deixa vazio quando não há nada', () => {
    expect(withTags({ 'addr:street': 'Rua Augusta', 'addr:city': 'São Paulo' }).address).toBe(
      'Rua Augusta - São Paulo',
    );
    expect(withTags({}).address).toBeUndefined();
  });

  it('usa a tag alternativa quando a principal não existe', () => {
    const bathroom = withTags({ 'toilets:changing_table': 'yes', toilets_paper_supplied: 'yes' });

    expect(bathroom.hasBabyChanging).toBe(true);
    expect(bathroom.hasPaperSupplied).toBe(true);
  });
});
