import { Application, Request } from "express";
import passport from "passport";
import { Strategy as JwtStrategy } from "passport-jwt";

import { env } from "@configs";
import { User } from "@models";

const cookieExtractor = (req: Request) => {
  let token = null;
  if (req && req.cookies) {
    token = req.cookies.accessToken;
  }
  return token;
};

export const initPassport = (app: Application) => {
  const opts = {
    jwtFromRequest: cookieExtractor,
    secretOrKey: env.JWT_SECRET,
  };

  passport.use(
    "jwt",
    new JwtStrategy(opts, async (jwtPayload, done) => {
      try {
        const user = await User.findById(jwtPayload.userId);
        if (user) {
          return done(null, user);
        }
        return done(null, false);
      } catch (error) {
        return done(error, false);
      }
    })
  );

  app.use(passport.initialize());
};
