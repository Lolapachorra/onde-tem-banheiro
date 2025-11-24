import { IsIn, IsNotEmpty } from 'class-validator';

export class GetBathroomQueryDto {
  @IsNotEmpty({ message: 'Query param "source" é obrigatório' })
  @IsIn(['osm', 'db'], {
    message: 'Fonte inválida. Valores aceitos: osm, db',
  })
  source: 'osm' | 'db';
}
