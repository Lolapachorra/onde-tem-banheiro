import { InMemoryBathroomRepository, makeBathroom } from '../../../testing/bathroom-fixtures';
import { SearchBathroomsUseCase } from './search-bathrooms.usecase';

describe('SearchBathroomsUseCase', () => {
  let bathrooms: InMemoryBathroomRepository;
  let useCase: SearchBathroomsUseCase;

  beforeEach(() => {
    bathrooms = new InMemoryBathroomRepository();
    useCase = new SearchBathroomsUseCase(bathrooms);
  });

  it('busca no repositório com a posição, o raio e o limite de 200 resultados', async () => {
    await useCase.execute(-23.5614, -46.6559, 1500);

    expect(bathrooms.searches).toEqual([{ latitude: -23.5614, longitude: -46.6559, radiusInMeters: 1500, limit: 200 }]);
  });

  it('devolve o que o repositório encontrou, na mesma ordem', async () => {
    const perto = makeBathroom({ name: 'perto' });
    const longe = makeBathroom({ name: 'longe' });
    bathrooms.seed(perto, 'BR-SP', new Date());
    bathrooms.seed(longe, 'BR-SP', new Date());

    const result = await useCase.execute(-23.5614, -46.6559, 1000);

    expect(result.map((b) => b.name)).toEqual(['perto', 'longe']);
  });
});
