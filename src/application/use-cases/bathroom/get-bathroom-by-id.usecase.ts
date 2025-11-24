import { Inject, Injectable } from '@nestjs/common';
import { IBathroomExternalSource } from 'src/domain/bathroom/contracts/bathroom-external-source.interface';
import { Bathroom } from 'src/domain/bathroom/entities/bathroom.entity';

@Injectable()
export class GetBathroomByIdUseCase {
  constructor(
    @Inject('IBathroomExternalSource')
    private readonly bathroomSource: IBathroomExternalSource,
  ) {}

  async execute(id: string): Promise<Bathroom | null> {
    console.log(id);
    const realId = Number(id.split(':')[1]);
    console.log(realId);
    const bathroom = await this.bathroomSource.getToiletById(realId);

    console.log(bathroom);
    return bathroom;
  }
}
