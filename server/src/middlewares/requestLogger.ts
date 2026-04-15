import { Request, Response, NextFunction } from 'express';
import { logger } from '@utils';

export const requestLogger = (req: Request, res: Response, next: NextFunction) => {
  const startTime = Date.now();

  logger.info(`[START] API Called: ${req.method} ${req.originalUrl}`);

  res.on('finish', () => {
    const endTime = Date.now();
    const duration = endTime - startTime;
    logger.info(`[END] API Responded: ${req.method} ${req.originalUrl} - Status: ${res.statusCode} - ${duration}ms`);
  });

  next();
};