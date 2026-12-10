import { NotFoundError } from '../../../domain/shared/errors';
import { InMemoryBathroomRepository, makeBathroom } from '../../../testing/bathroom-fixtures';
import { GetBathroomByIdUseCase } from './get-bathroom-by-id.usecase';

describe('GetBathroomByIdUseCase', () => {
  let bathrooms: InMemoryBathroomRepository;
  let useCase: GetBathroomByIdUseCase;

  beforeEach(() => {
    bathrooms = new InMemoryBathroomRepository();
    useCase = new GetBathroomByIdUseCase(bathrooms);
  });

  it('devolve o banheiro com o id pedido', async () => {
    const bathroom = makeBathroom({ name: 'Banheiro da praça' });
    bathrooms.seed(bathroom, 'BR-SP', new Date());

    await expect(useCase.execute(bathroom.id)).resolves.toBe(bathroom);
  });

  it('lança NotFoundError com o código bathroom.not_found quando não existe', async () => {
    const error = await useCase.execute('00000000-0000-4000-8000-000000000000').catch((e: unknown) => e);

    expect(error).toBeInstanceOf(NotFoundError);
    expect((error as NotFoundError).getStatusCode()).toBe(404);
    expect((error as NotFoundError).toResponseBody()).toMatchObject({ errorCode: 'bathroom.not_found' });
  });

  it('trata banheiros desativados como inexistentes', async () => {
    const bathroom = makeBathroom();
    bathrooms.seed(bathroom, 'BR-SP', new Date('2026-01-01'));
    await bathrooms.deactivateNotSeenSince(bathroom.source, 'BR-SP', new Date('2026-02-01'));

    await expect(useCase.execute(bathroom.id)).rejects.toBeInstanceOf(NotFoundError);
  });
});
