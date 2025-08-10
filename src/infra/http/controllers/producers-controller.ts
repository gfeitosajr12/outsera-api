// src/interfaces/http/controllers/producer-controller.ts
import { NextFunction, Request, Response } from 'express';
import { GetProducerAwardIntervalsUseCase } from '../../../application/get-producer-award-intervals.usecase';
import { IMoviesRepository } from '../../../ports/movies-repository.port';

export class ProducerController {
  private getProducerAwardIntervalsUseCase: GetProducerAwardIntervalsUseCase;

  constructor(repository: IMoviesRepository) {
    this.getProducerAwardIntervalsUseCase = new GetProducerAwardIntervalsUseCase(repository);
    this.getProducerAwardIntervals = this.getProducerAwardIntervals.bind(this);
  }

  async getProducerAwardIntervals(_: Request, res: Response, next: NextFunction) {
    try {
      const result = await this.getProducerAwardIntervalsUseCase.exec();
      res.json(result);
    } catch (err) {
      next(err);
    }
  }
}
