import Joi from 'joi';

export const envSchema = Joi.object({
  NODE_ENV: Joi.string().valid('development', 'production', 'test').default('development'),
  PORT: Joi.number().default(5000),
  MONGO_URI: Joi.string().required().messages({
    'any.required': 'MONGO_URI is required',
    'string.empty': 'MONGO_URI cannot be empty',
  }),
  JWT_SECRET: Joi.string().required().messages({
    'any.required': 'JWT_SECRET is required',
    'string.empty': 'JWT_SECRET cannot be empty',
  }),
  JWT_EXPIRES_IN: Joi.string().default('7d'),
  CLIENT_URL: Joi.string().uri().default('http://localhost:5173'),
});
