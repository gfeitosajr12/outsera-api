import path from 'path';
import { SqliteMovieRepository } from './adapters/sqlite-movies-repository.adapter';
import { App } from './infra/http/app';
import { ProducerController } from './infra/http/controllers/producers-controller';
import { initializeDatabaseWithCSV } from './scripts/init_db';

async function bootstrap() {
  const csvPath = path.resolve(__dirname, '../data.csv');
  const db = await initializeDatabaseWithCSV(csvPath);
  const repository = new SqliteMovieRepository(db);
  const producerController = new ProducerController(repository);
  const appInstance = new App();

  appInstance.app.get('/producers/award-intervals', producerController.getProducerAwardIntervals);

  const port = 3000;
  appInstance.app.listen(port, () => {
    console.log(`Server rodando na porta ${port}`);
  });
}

bootstrap().catch(console.error);
