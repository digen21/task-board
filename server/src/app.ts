import cookieParser from 'cookie-parser';
import express from 'express';
import helmet from 'helmet';

import { apiLimiter, errorHandler, initCors, initPassport, requestLogger, sanitize } from '@middlewares';
import routes from '@routes';

const app = express();

// Middlewares
app.use(helmet());
app.use(requestLogger);
app.use(initCors);
app.use(sanitize);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

initPassport(app);

// Routes
app.use('/api', apiLimiter, routes);

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

// Global error handler
app.use(errorHandler);

export default app;
