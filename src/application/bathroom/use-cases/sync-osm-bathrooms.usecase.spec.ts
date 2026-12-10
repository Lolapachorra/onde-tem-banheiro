import { Logger } from '@nestjs/common';
import {
  FakeBathroomExternalSource,
  InMemoryBathroomRepository,
  makeBathroom,
  makeBathrooms,
} from '../../../testing/bathroom-fixtures';
import { SyncOsmBathroomsUseCase } from './sync-osm-bathrooms.usecase';

// Valores padrão do ApplicationEnv: 5 s entre estados e desativação após 3 dias.
const DELAY_BETWEEN_REGIONS_MS = 5_000;
const NOW = new Date('2026-12-10T04:00:00Z');
const daysAgo = (days: number) => new Date(NOW.getTime() - days * 86_400_000);

describe('SyncOsmBathroomsUseCase', () => {
  let osm: FakeBathroomExternalSource;
  let bathrooms: InMemoryBathroomRepository;
  let useCase: SyncOsmBathroomsUseCase;

  /** Roda a sincronização avançando os timers das pausas entre estados. */
  const sync = async (regions: string[]) => {
    const promise = useCase.execute(regions);
    await vi.runAllTimersAsync();
    return promise;
  };

  beforeAll(() => {
    Logger.overrideLogger(false);
  });

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
    osm = new FakeBathroomExternalSource();
    bathrooms = new InMemoryBathroomRepository();
    useCase = new SyncOsmBathroomsUseCase(osm, bathrooms);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('importa cada estado e grava os banheiros com a região de origem', async () => {
    const dataTimestamp = new Date('2026-12-10T03:35:40Z');
    osm.respond('BR-AC', makeBathrooms(3), dataTimestamp).respond('BR-AL', makeBathrooms(2));

    const results = await sync(['BR-AC', 'BR-AL']);

    expect(results).toEqual([
      { region: 'BR-AC', status: 'ok', imported: 3, deactivated: 0, dataTimestamp },
      expect.objectContaining({ region: 'BR-AL', status: 'ok', imported: 2 }),
    ]);
    expect(bathrooms.active('BR-AC')).toHaveLength(3);
    expect(bathrooms.active('BR-AL')).toHaveLength(2);
  });

  it('espera o intervalo entre um estado e outro', async () => {
    osm.respond('BR-AC', makeBathrooms(1)).respond('BR-AL', makeBathrooms(1));

    const promise = useCase.execute(['BR-AC', 'BR-AL']);

    await vi.advanceTimersByTimeAsync(DELAY_BETWEEN_REGIONS_MS - 1);
    expect(osm.calls).toEqual(['BR-AC']);

    await vi.advanceTimersByTimeAsync(1);
    expect(osm.calls).toEqual(['BR-AC', 'BR-AL']);

    await promise;
  });

  it('segue para os próximos estados quando um falha, sem mexer nos dados dele', async () => {
    const existente = makeBathroom();
    bathrooms.seed(existente, 'BR-AC', daysAgo(10));
    osm.fail('BR-AC', new Error('HTTP 504')).respond('BR-AL', makeBathrooms(1));

    const results = await sync(['BR-AC', 'BR-AL']);

    expect(results).toEqual([
      { region: 'BR-AC', status: 'failed', reason: 'HTTP 504' },
      expect.objectContaining({ region: 'BR-AL', status: 'ok' }),
    ]);
    // Mesmo sem aparecer há 10 dias, não é desativado: a importação do estado falhou.
    expect(bathrooms.active('BR-AC')).toEqual([existente]);
  });

  it('ignora a resposta quando ela traz menos da metade dos banheiros que o estado já tem', async () => {
    makeBathrooms(10).forEach((b) => bathrooms.seed(b, 'BR-SP', daysAgo(10)));
    osm.respond('BR-SP', makeBathrooms(4));

    const [result] = await sync(['BR-SP']);

    expect(result).toMatchObject({ region: 'BR-SP', status: 'skipped' });
    expect(bathrooms.active('BR-SP')).toHaveLength(10);
  });

  it('aceita a resposta com exatamente metade dos banheiros', async () => {
    makeBathrooms(10).forEach((b) => bathrooms.seed(b, 'BR-SP', daysAgo(1)));
    osm.respond('BR-SP', makeBathrooms(5));

    const [result] = await sync(['BR-SP']);

    expect(result).toMatchObject({ status: 'ok', imported: 5 });
  });

  it('aceita qualquer quantidade na primeira importação de um estado', async () => {
    osm.respond('BR-RR', makeBathrooms(1));

    const [result] = await sync(['BR-RR']);

    expect(result).toMatchObject({ status: 'ok', imported: 1 });
  });

  it('desativa só os banheiros da região que não aparecem há mais de 3 dias', async () => {
    const sumiuHaMuitoTempo = makeBathroom();
    const vistoOntem = makeBathroom();
    const deOutroEstado = makeBathroom();
    bathrooms.seed(sumiuHaMuitoTempo, 'BR-SP', daysAgo(4));
    bathrooms.seed(vistoOntem, 'BR-SP', daysAgo(1));
    bathrooms.seed(deOutroEstado, 'BR-RJ', daysAgo(30));
    const novos = makeBathrooms(2);
    osm.respond('BR-SP', novos);

    const [result] = await sync(['BR-SP']);

    expect(result).toMatchObject({ status: 'ok', imported: 2, deactivated: 1 });
    expect(bathrooms.active('BR-SP')).toEqual(expect.arrayContaining([vistoOntem, ...novos]));
    expect(bathrooms.active('BR-SP')).not.toContain(sumiuHaMuitoTempo);
    expect(bathrooms.active('BR-RJ')).toEqual([deOutroEstado]);
  });

  it('importa só uma vez um banheiro que vem repetido na resposta', async () => {
    const bathroom = makeBathroom({ sourceId: 'way/42' });
    osm.respond('BR-DF', [bathroom, makeBathroom({ sourceId: 'way/42' })]);

    const [result] = await sync(['BR-DF']);

    expect(result).toMatchObject({ status: 'ok', imported: 1 });
    expect(bathrooms.active('BR-DF')).toHaveLength(1);
  });

  it('ignora uma segunda execução enquanto a primeira ainda está rodando', async () => {
    osm.respond('BR-AC', makeBathrooms(1));

    const primeira = useCase.execute(['BR-AC']);
    const segunda = useCase.execute(['BR-AC']);
    await vi.runAllTimersAsync();

    await expect(segunda).resolves.toEqual([]);
    await expect(primeira).resolves.toHaveLength(1);
    expect(osm.calls).toEqual(['BR-AC']);
  });
});
