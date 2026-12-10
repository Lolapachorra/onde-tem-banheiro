import { Inject, Injectable } from '@nestjs/common';
import type { Bathroom } from '../../../domain/bathroom/entities/bathroom.entity';
import { BathroomErrorCode as Code } from '../../../domain/bathroom/errors/bathroom.error-codes';
import type { BathroomRepository } from '../../../domain/bathroom/repositories/bathroom.repository';
import { NotFoundError } from '../../../domain/shared/errors';
import { BATHROOM_DI } from '../di-tokens';

@Injectable()
export class GetBathroomByIdUseCase {
  constructor(@Inject(BATHROOM_DI.BathroomRepository) private readonly bathrooms: BathroomRepository) {}

  async execute(id: string): Promise<Bathroom> {
    const bathroom = await this.bathrooms.findById(id);

    if (!bathroom) {
      throw new NotFoundError('Banheiro não encontrado.', Code.NOT_FOUND);
    }

    return bathroom;
  }
}
