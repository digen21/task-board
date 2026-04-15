import dotenv from 'dotenv';
dotenv.config();

import { envSchema } from '@validators';

const validateEnv = () => {
  const { error, value } = envSchema.validate(
    {
      NODE_ENV: process.env.NODE_ENV,
      PORT: process.env.PORT,
      MONGO_URI: process.env.MONGO_URI,
      JWT_SECRET: process.env.JWT_SECRET,
      JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN,
      CLIENT_URL: process.env.CLIENT_URL,
    },
    { abortEarly: false },
  );

  if (error) {
    throw new Error(
      `Environment validation failed: ${error.details.map((d) => d.message).join(', ')}`,
    );
  }

  return value;
};

export const env = validateEnv();
