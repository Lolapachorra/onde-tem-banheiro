import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { MAX_SEARCH_RADIUS_IN_METERS, SearchBathroomsQueryDto } from './search-bathrooms-query.dto';

const validateQuery = async (query: Record<string, string>) => {
  const dto = plainToInstance(SearchBathroomsQueryDto, query);
  const errors = await validate(dto);
  return { dto, messages: errors.flatMap((e) => Object.values(e.constraints ?? {})) };
};

const valid = { latitude: '-23.5614', longitude: '-46.6559', radiusInMeters: '1000' };

describe('SearchBathroomsQueryDto', () => {
  it('aceita uma busca válida e converte os textos em números', async () => {
    const { dto, messages } = await validateQuery(valid);

    expect(messages).toEqual([]);
    expect(dto).toMatchObject({ latitude: -23.5614, longitude: -46.6559, radiusInMeters: 1000 });
  });

  it('aceita o raio máximo do app (25 km) e recusa acima dele', async () => {
    expect(MAX_SEARCH_RADIUS_IN_METERS).toBe(25_000);

    expect((await validateQuery({ ...valid, radiusInMeters: '25000' })).messages).toEqual([]);
    expect((await validateQuery({ ...valid, radiusInMeters: '25001' })).messages).toEqual([
      'radiusInMeters deve ser no máximo 25000',
    ]);
  });

  it.each([
    ['latitude fora de -90..90', { latitude: '91' }, 'latitude inválida'],
    ['longitude fora de -180..180', { longitude: '-181' }, 'longitude inválida'],
    ['raio zero', { radiusInMeters: '0' }, 'radiusInMeters deve ser no mínimo 1'],
    ['raio que não é número', { radiusInMeters: 'abc' }, 'radiusInMeters deve ser um número'],
  ])('recusa %s', async (_, override, message) => {
    const { messages } = await validateQuery({ ...valid, ...override });

    expect(messages).toContain(message);
  });
});
