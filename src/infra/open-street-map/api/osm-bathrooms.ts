export interface OSMNode {
  id: number;
  lat: number;
  lon: number;
  tags?: {
    name?: string;
    amenity?: string;
    fee?: 'yes' | 'no';
    key?: 'yes' | 'no';
    locked?: 'yes' | 'no';
    centralkey?: string;
    access?:
      | 'yes'
      | 'customers'
      | 'private'
      | 'permissive'
      | 'centralkey'
      | 'no'
      | 'destination';
    wheelchair?: 'yes' | 'no' | 'limited' | 'designated';
    changing_table?: 'yes' | 'no';
    'toilets:changing_table'?: 'yes' | 'no';
    unisex?: 'yes' | 'no';
    male?: 'yes' | 'no';
    female?: 'yes' | 'no';
    opening_hours?: string;
    level?: string;
    'toilets:handwashing'?: 'yes' | 'no';
    'toilets:paper_supplied'?: 'yes' | 'no';
    toilets_paper_supplied?: 'yes' | 'no';
    soap?: 'yes' | 'no';
    operator?: string;
    'addr:street'?: string;
    'addr:housenumber'?: string;
    'addr:city'?: string;
    'addr:postcode'?: string;
    'addr:state'?: string;
    [key: string]: any;
  };
}

export interface OSMResponse {
  version: number;
  generator: string;
  elements: OSMNode[];
}
