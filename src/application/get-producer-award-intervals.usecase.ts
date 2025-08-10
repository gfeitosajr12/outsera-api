import { IMoviesRepository } from '../ports/movies-repository.port';

export class GetProducerAwardIntervalsUseCase {
  constructor(private readonly repository: IMoviesRepository) {}

  async exec() {
    const max = await this.repository.findProducerWithLongestAwardInterval();
    const min = await this.repository.findProducerWithShortestAwardInterval();
    return { min, max };
  }
}
