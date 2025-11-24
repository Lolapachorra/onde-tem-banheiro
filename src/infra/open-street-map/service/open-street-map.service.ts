import { Injectable } from '@nestjs/common';
import { OpenStreetMapApi } from 'src/config/api.config';
import { Bathroom } from 'src/domain/bathroom/entities/bathroom.entity';
import { IBathroomExternalSource } from 'src/domain/bathroom/contracts/bathroom-external-source.interface';
import { OsmBathroomMapper } from '../mappers/osm-bathroom.mapper';
import { OSMResponse } from '../api/osm-bathrooms';

@Injectable()
export class OpenStreetMapService implements IBathroomExternalSource {
  private readonly DEFAULT_TIMEOUT = 25;
  private readonly BRAZIL_TIMEOUT = 300;
  private readonly BRAZIL_BOUNDS = {
    latMin: -33.75, // Sul - Rio Grande do Sul
    latMax: 5.27, // Norte - Roraima
    lonMin: -73.99, // Oeste - Acre
    lonMax: -28.84, // Leste - Fernando de Noronha
  };

  async searchToilets(
    latitude: number,
    longitude: number,
    radiusInMeters: number,
  ): Promise<Bathroom[]> {
    const query = this.buildRadiusQuery(
      latitude,
      longitude,
      radiusInMeters,
      this.DEFAULT_TIMEOUT,
    );

    const elements = await this.executeQuery(query);
    return this.mapToBathrooms(elements);
  }

  async searchBrazilToilets(): Promise<Bathroom[]> {
    console.log('🇧🇷 Buscando todos os banheiros do Brasil...');

    const query = this.buildBoundingBoxQuery(
      this.BRAZIL_BOUNDS,
      this.BRAZIL_TIMEOUT,
    );

    const elements = await this.executeQuery(query, this.BRAZIL_TIMEOUT * 1000);
    const bathrooms = this.mapToBathrooms(elements);

    console.log(`✅ Encontrados ${bathrooms.length} banheiros no Brasil`);
    console.log(bathrooms);
    return bathrooms;
  }

  async getToiletById(osmId: number): Promise<Bathroom | null> {
    const query = this.buildNodeByIdQuery(osmId, this.DEFAULT_TIMEOUT);

    const elements = await this.executeQuery(query);

    if (elements.length === 0) {
      return null;
    }

    return OsmBathroomMapper.toDomain(elements[0]);
  }

  private buildRadiusQuery(
    latitude: number,
    longitude: number,
    radius: number,
    timeout: number,
  ): string {
    return `
      [out:json][timeout:${timeout}];
      (
        node["amenity"="toilets"](around:${radius},${latitude},${longitude});
      );
      out body;
    `.trim();
  }

  private buildBoundingBoxQuery(
    bounds: { latMin: number; latMax: number; lonMin: number; lonMax: number },
    timeout: number,
  ): string {
    return `
      [out:json][timeout:${timeout}];
      (
        node["amenity"="toilets"](${bounds.latMin},${bounds.lonMin},${bounds.latMax},${bounds.lonMax});
      );
      out body;
    `.trim();
  }

  private buildNodeByIdQuery(nodeId: number, timeout: number): string {
    return `
      [out:json][timeout:${timeout}];
      node(${nodeId});
      out body;
    `.trim();
  }

  private async executeQuery(
    query: string,
    timeout?: number,
  ): Promise<OSMResponse['elements']> {
    try {
      const { data } = await OpenStreetMapApi.post<OSMResponse>(
        '',
        `data=${encodeURIComponent(query)}`,
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          ...(timeout && { timeout }),
        },
      );

      return data.elements || [];
    } catch (error) {
      console.error('Erro ao buscar banheiros do OSM:', error);
      throw error;
    }
  }

  private mapToBathrooms(elements: OSMResponse['elements']): Bathroom[] {
    return elements.map((element) => OsmBathroomMapper.toDomain(element));
  }
}
