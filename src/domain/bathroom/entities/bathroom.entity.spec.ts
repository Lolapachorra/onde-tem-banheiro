import { BathroomSource } from '../enums/bathroom-source.enum';
import { Bathroom } from './bathroom.entity';

describe('Bathroom', () => {
  it('create gera um id UUID novo', () => {
    const props = { location: { lat: -23.5, lng: -46.6 }, source: BathroomSource.OSM };

    const a = Bathroom.create(props);
    const b = Bathroom.create(props);

    expect(a.id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    expect(a.id).not.toBe(b.id);
  });

  it('restore mantém o id recebido', () => {
    const bathroom = Bathroom.restore({
      id: 'b1f3c1d2-1111-4222-8333-444455556666',
      location: { lat: 0, lng: 0 },
      source: BathroomSource.USER_CONTRIBUTED,
    });

    expect(bathroom.id).toBe('b1f3c1d2-1111-4222-8333-444455556666');
  });

  it('serializa todos os campos no toJSON, que é o que a API devolve', () => {
    const createdAt = new Date('2026-12-10T03:37:00Z');
    const bathroom = Bathroom.restore({
      id: 'b1f3c1d2-1111-4222-8333-444455556666',
      location: { lat: -23.5614, lng: -46.6559 },
      name: 'Banheiro do parque',
      isAccessible: true,
      requiresPayment: false,
      source: BathroomSource.OSM,
      sourceId: 'way/72317319',
      createdAt,
    });

    expect(JSON.parse(JSON.stringify(bathroom))).toEqual({
      id: 'b1f3c1d2-1111-4222-8333-444455556666',
      location: { lat: -23.5614, lng: -46.6559 },
      name: 'Banheiro do parque',
      isAccessible: true,
      requiresPayment: false,
      source: 'osm',
      sourceId: 'way/72317319',
      createdAt: '2026-12-10T03:37:00.000Z',
    });
  });

  it('não expõe campos internos com underline no JSON', () => {
    const bathroom = Bathroom.create({ location: { lat: 0, lng: 0 }, source: BathroomSource.OSM });

    expect(Object.keys(bathroom.toJSON()).some((key) => key.startsWith('_'))).toBe(false);
  });
});
