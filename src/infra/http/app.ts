import express, { NextFunction, Request, Response } from 'express';

export class App {
  public app = express();

  constructor() {
    this.app.use(express.json());
    this.app.use(this.errorHandler);
  }

  private errorHandler(err: any, req: Request, res: Response, next: NextFunction) {
    console.error('Erro não tratado:', err);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
}
