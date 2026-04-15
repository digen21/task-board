import jwt, { SignOptions } from "jsonwebtoken";
import { env } from "@configs";

export const generateToken = (userId: string, role: string): string => {
  const options: SignOptions = {
    expiresIn: env.JWT_EXPIRES_IN,
  } as SignOptions;
  return jwt.sign({ userId, role }, env.JWT_SECRET, options);
};

export const verifyToken = (token: string): jwt.JwtPayload => {
  return jwt.verify(token, env.JWT_SECRET) as jwt.JwtPayload;
};
