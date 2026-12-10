export type OSMElementType = 'node' | 'way' | 'relation';

export interface OSMTags {
  name?: string;
  amenity?: string;
  fee?: string;
  key?: string;
  locked?: string;
  centralkey?: string;
  access?: string;
  wheelchair?: string;
  changing_table?: string;
  'toilets:changing_table'?: string;
  unisex?: string;
  male?: string;
  female?: string;
  opening_hours?: string;
  level?: string;
  'toilets:handwashing'?: string;
  'toilets:paper_supplied'?: string;
  toilets_paper_supplied?: string;
  soap?: string;
  operator?: string;
  'addr:street'?: string;
  'addr:housenumber'?: string;
  'addr:city'?: string;
  'addr:postcode'?: string;
  'addr:state'?: string;
  [key: string]: string | undefined;
}

/**
 * Elemento devolvido por `out tags center meta`. Nodes trazem `lat`/`lon`;
 * ways e relations trazem `center`.
 */
export interface OSMElement {
  type: OSMElementType;
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  timestamp?: string;
  tags?: OSMTags;
}

export interface OSMResponse {
  version: number;
  generator: string;
  osm3s?: { timestamp_osm_base?: string };
  /** O Overpass devolve HTTP 200 com `remark` quando a consulta falha no meio. */
  remark?: string;
  elements: OSMElement[];
}
