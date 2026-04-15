import cors from 'cors';
import { env } from '@configs';

export const initCors = cors({ origin: env.CLIENT_URL, credentials: true });
