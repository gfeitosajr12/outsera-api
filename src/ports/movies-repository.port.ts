export type ProducerAwardResponse = {
  producer: string;
  interval: number;
  previousWin: number;
  followingWin: number;
};

export interface IMoviesRepository {
  findProducerWithLongestAwardInterval(): Promise<ProducerAwardResponse[]>;
  findProducerWithShortestAwardInterval(): Promise<ProducerAwardResponse[]>;
}
