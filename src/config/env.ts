const toInt = (value: string | undefined, fallback: number): number => {
  const parsed = Number.parseInt(value ?? '', 10);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const toList = (value: string | undefined, fallback: string[]): string[] => {
  const items = (value ?? '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
  return items.length > 0 ? items : fallback;
};

export default class ApplicationEnv {
  public static readonly PostgreUrl = String(process.env.POSTGRES_URL);

  public static readonly AppEnv = String(process.env.APP_ENV);

  public static readonly Port = Number(process.env.PORT ?? 3000);

  /** Instâncias do Overpass, tentadas em ordem. O overpass-api.de baniu o IP de desenvolvimento. */
  public static readonly OverpassUrls = toList(process.env.OVERPASS_URLS, [
    'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
    'https://overpass.private.coffee/api/interpreter',
  ]);

  public static readonly OverpassRequestTimeoutMs = toInt(process.env.OVERPASS_REQUEST_TIMEOUT_MS, 200_000);

  /** Instâncias com dados mais velhos que isso são descartadas. */
  public static readonly OverpassMaxStalenessHours = toInt(process.env.OVERPASS_MAX_STALENESS_HOURS, 48);

  public static readonly OverpassUserAgent = 'onde-tem-banheiro-importer/0.1';

  /** Liga o cron de importação do OSM. Ligue só no servidor que deve importar. */
  public static readonly OsmSyncEnabled = process.env.OSM_SYNC_ENABLED === 'true';

  public static readonly OsmSyncCron = process.env.OSM_SYNC_CRON ?? '0 0 4 * * *';

  public static readonly OsmSyncTimeZone = 'America/Sao_Paulo';

  public static readonly OsmSyncDelayBetweenRegionsMs = toInt(process.env.OSM_SYNC_DELAY_MS, 5_000);

  /** Banheiro que não aparece há esse tempo em importações bem-sucedidas é desativado. */
  public static readonly OsmSyncDeactivateAfterDays = toInt(process.env.OSM_SYNC_DEACTIVATE_AFTER_DAYS, 3);

  /** Se um estado vier com menos que essa fração da contagem atual, a resposta é descartada. */
  public static readonly OsmSyncMinRatioToPrevious = 0.5;
}
