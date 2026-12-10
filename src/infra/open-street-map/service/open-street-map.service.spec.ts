import { Logger } from '@nestjs/common';
import axios, { type AxiosInstance } from 'axios';
import type { MockInstance } from 'vitest';
import ApplicationEnv from '../../../config/env';
import type { OSMElement } from '../api/osm-bathrooms';
import { OpenStreetMapService, OverpassError } from './open-street-map.service';

const NOW = new Date('2026-12-10T04:00:00Z');
const URLS = ApplicationEnv.OverpassUrls;
const FIRST_BACKOFF_MS = 30_000;

const overpassBody = (elements: OSMElement[] = [], extra: { timestamp?: string; remark?: string } = {}): string =>
  JSON.stringify({
    version: 0.6,
    generator: 'Overpass API',
    osm3s: { timestamp_osm_base: extra.timestamp ?? '2026-12-10T03:35:40Z' },
    ...(extra.remark ? { remark: extra.remark } : {}),
    elements,
  });

const ok = (body = overpassBody()) => ({ status: 200, data: body });

describe('OpenStreetMapService', () => {
  let post: ReturnType<typeof vi.fn>;
  let createHttp: MockInstance<typeof axios.create>;
  let service: OpenStreetMapService;

  const postedUrls = () => post.mock.calls.map(([url]) => url as string);

  beforeAll(() => {
    Logger.overrideLogger(false);
  });

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
    post = vi.fn();
    createHttp = vi.spyOn(axios, 'create').mockReturnValue({ post } as unknown as AxiosInstance);
    service = new OpenStreetMapService();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('converte nodes, ways e relations em banheiros e usa o timestamp da instância', async () => {
    post.mockResolvedValueOnce(
      ok(
        overpassBody([
          { type: 'node', id: 1, lat: -23.5, lon: -46.6, tags: { amenity: 'toilets', name: 'Praça' } },
          { type: 'way', id: 2, center: { lat: -19.8, lon: -43.9 }, tags: { amenity: 'toilets' } },
          { type: 'relation', id: 3, tags: { amenity: 'toilets' } },
        ]),
      ),
    );

    const { bathrooms, dataTimestamp } = await service.fetchRegion('BR-SP');

    expect(bathrooms.map((b) => b.sourceId)).toEqual(['node/1', 'way/2']);
    expect(bathrooms[0].name).toBe('Praça');
    expect(dataTimestamp).toEqual(new Date('2026-12-10T03:35:40Z'));
  });

  it('consulta o estado pedido incluindo banheiros mapeados como área', async () => {
    post.mockResolvedValueOnce(ok());

    await service.fetchRegion('BR-SP');

    const [url, body] = post.mock.calls[0] as [string, string];
    const query = decodeURIComponent(body.replace(/^data=/, ''));
    expect(url).toBe(URLS[0]);
    expect(query).toContain('area["ISO3166-2"="BR-SP"]["admin_level"="4"]');
    expect(query).toContain('nwr["amenity"="toilets"](area.region)');
    expect(query).toContain('out tags center meta');
  });

  it('se identifica com um User-Agent próprio', () => {
    const [config] = createHttp.mock.calls[0];
    expect(config?.headers).toMatchObject({ 'User-Agent': ApplicationEnv.OverpassUserAgent });
  });

  describe('falhas de uma instância (tenta a próxima)', () => {
    it.each([
      ['HTTP 504', { status: 504, data: '<html><h1>504 Gateway Time-out</h1></html>' }],
      ['HTML com status 200', { status: 200, data: '<html><p>runtime error: open64</p></html>' }],
      ['consulta incompleta (remark)', ok(overpassBody([], { remark: 'runtime error: Query timed out' }))],
      ['dados com mais de 48h', ok(overpassBody([], { timestamp: '2026-07-24T11:04:51Z' }))],
      ['JSON sem elements', { status: 200, data: '{"version":0.6}' }],
    ])('%s', async (_, firstResponse) => {
      post.mockResolvedValueOnce(firstResponse).mockResolvedValueOnce(ok());

      await expect(service.fetchRegion('BR-SP')).resolves.toBeDefined();

      expect(postedUrls()).toEqual([URLS[0], URLS[1]]);
    });

    it('erro de rede', async () => {
      post.mockRejectedValueOnce(new Error('ECONNRESET')).mockResolvedValueOnce(ok());

      await expect(service.fetchRegion('BR-SP')).resolves.toBeDefined();

      expect(postedUrls()).toEqual([URLS[0], URLS[1]]);
    });
  });

  it('espera antes de começar uma nova rodada quando todas as instâncias falham', async () => {
    URLS.forEach(() => post.mockResolvedValueOnce({ status: 504, data: '' }));
    post.mockResolvedValueOnce(ok());

    const promise = service.fetchRegion('BR-SP');

    await vi.advanceTimersByTimeAsync(FIRST_BACKOFF_MS - 1);
    expect(post).toHaveBeenCalledTimes(URLS.length);

    await vi.advanceTimersByTimeAsync(1);
    await expect(promise).resolves.toBeDefined();
    expect(post).toHaveBeenCalledTimes(URLS.length + 1);
  });

  it('desiste depois de 3 rodadas e lista as falhas de cada instância', async () => {
    post.mockResolvedValue({ status: 504, data: 'Gateway Time-out' });

    const promise = service.fetchRegion('BR-GO');
    const assertion = expect(promise).rejects.toThrow(OverpassError);
    await vi.runAllTimersAsync();

    await assertion;
    await expect(promise).rejects.toThrow(/BR-GO.*HTTP 504/);
    expect(post).toHaveBeenCalledTimes(3 * URLS.length);
  });
});
