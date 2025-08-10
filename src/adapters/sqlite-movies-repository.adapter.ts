import sqlite3 from 'sqlite3';
import { IMoviesRepository, ProducerAwardResponse } from '../ports/movies-repository.port';

type ProducerWin = {
  producer: string;
  year: number;
};

export class SqliteMovieRepository implements IMoviesRepository {
  constructor(private readonly db: sqlite3.Database) {}
  async findProducerAwardIntervals(): Promise<{ min: ProducerAwardResponse[]; max: ProducerAwardResponse[] }> {
    const sql = `
      SELECT
        TRIM(value) AS producer,
        m.year
      FROM
        movies m,
        json_each(
          json_array(
            REPLACE(REPLACE(m.producers, ' and ', ','), ', ', ',')
          )
        )
      WHERE
        m.winner = 'yes'
      ORDER BY
        producer, year;
    `;

    const rows = await this.all<{ producer: string; year: number }>(sql);

    const producerMap = new Map<string, number[]>();
    rows.forEach(({ producer, year }) => {
      if (!producerMap.has(producer)) producerMap.set(producer, []);
      producerMap.get(producer)!.push(year);
    });

    const intervals: ProducerAwardResponse[] = [];
    producerMap.forEach((years, producer) => {
      years.sort((a, b) => a - b);
      for (let i = 1; i < years.length; i++) {
        intervals.push({
          producer,
          interval: years[i] - years[i - 1],
          previousWin: years[i - 1],
          followingWin: years[i],
        });
      }
    });

    const minInterval = Math.min(...intervals.map((i) => i.interval));
    const maxInterval = Math.max(...intervals.map((i) => i.interval));

    const min = intervals.filter((i) => i.interval === minInterval);
    const max = intervals.filter((i) => i.interval === maxInterval);

    return { min, max };
  }

  private async getWinnerRows() {
    return this.all<{ year: number; producers: string }>(`SELECT year, producers FROM movies WHERE winner = 'yes'`);
  }

  private parseProducerWins(rows: { year: number; producers: string }[]): ProducerWin[] {
    return rows.flatMap(({ year, producers }) =>
      producers
        .split(/,| and /i)
        .map((p) => p.trim())
        .filter(Boolean)
        .map((producer) => ({ producer, year }))
    );
  }

  private groupByProducer(producerWins: ProducerWin[]): Map<string, number[]> {
    const map = new Map<string, number[]>();
    for (const { producer, year } of producerWins) {
      const normalizedProducer = producer.trim();
      if (!map.has(normalizedProducer)) map.set(normalizedProducer, []);
      map.get(normalizedProducer)!.push(year);
    }
    return map;
  }

  private calculateIntervals(producerMap: Map<string, number[]>): ProducerAwardResponse[] {
    const intervals: ProducerAwardResponse[] = [];
    for (const [producer, years] of producerMap.entries()) {
      const sortedYears = years.sort((a, b) => a - b);
      for (let i = 1; i < sortedYears.length; i++) {
        intervals.push({
          producer,
          interval: sortedYears[i] - sortedYears[i - 1],
          previousWin: sortedYears[i - 1],
          followingWin: sortedYears[i],
        });
      }
    }
    return intervals;
  }

  async findProducerWithLongestAwardInterval(): Promise<ProducerAwardResponse[]> {
    const rows = await this.getWinnerRows();
    const producerWins = this.parseProducerWins(rows);
    const producerMap = this.groupByProducer(producerWins);
    const intervals = this.calculateIntervals(producerMap);
    if (intervals.length === 0) return [];
    const maxInterval = Math.max(...intervals.map((i) => i.interval));
    return intervals.filter((i) => i.interval === maxInterval);
  }

  async findProducerWithShortestAwardInterval(): Promise<ProducerAwardResponse[]> {
    const rows = await this.getWinnerRows();
    const producerWins = this.parseProducerWins(rows);
    const producerMap = this.groupByProducer(producerWins);
    const intervals = this.calculateIntervals(producerMap);
    if (intervals.length === 0) return [];
    const minInterval = Math.min(...intervals.map((i) => i.interval));
    return intervals.filter((i) => i.interval === minInterval);
  }

  private all<T>(sql: string, params: any[] = []): Promise<T[]> {
    return new Promise((resolve, reject) => {
      this.db.all(sql, params, (err, rows) => (err ? reject(err) : resolve(rows as T[])));
    });
  }
}
