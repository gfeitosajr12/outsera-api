import path from 'path';
import request from 'supertest';
import { SqliteMovieRepository } from '../../src/adapters/sqlite-movies-repository.adapter';
import { App } from '../../src/infra/http/app';
import { ProducerController } from '../../src/infra/http/controllers/producers-controller';
import { initializeDatabaseWithCSV } from '../../src/scripts/init_db';

describe('Producers API Integration Tests', () => {
  let objApp: App;

  beforeAll(async () => {
    const csvPath = path.resolve(__dirname, '../../data.csv');
    const db = await initializeDatabaseWithCSV(csvPath);
    const repository = new SqliteMovieRepository(db);
    const producerController = new ProducerController(repository);
    objApp = new App();
    objApp.app.get('/producers/award-intervals', producerController.getProducerAwardIntervals);
  });

  it('should return the correct producers with the longest and shortest award intervals', async () => {
    const response = await request(objApp.app).get('/producers/award-intervals');
    expect(response.status).toBe(200);

    expect(response.body).toEqual({
      min: [
        {
          producer: 'Joel Silver',
          interval: 1,
          previousWin: 1990,
          followingWin: 1991,
        },
      ],
      max: [
        {
          producer: 'Matthew Vaughn',
          interval: 13,
          previousWin: 2002,
          followingWin: 2015,
        },
      ],
    });
  });
});
