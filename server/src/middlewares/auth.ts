import { Request, Response, NextFunction } from "express";
import httpStatus from "http-status";
import passport from "passport";
import { User, IUser } from "@models";
import { ServerError } from "@utils";

declare global {
  namespace Express {
    interface User extends IUser { }
  }
}

const isAuth = (req: Request, res: Response, next: NextFunction) => {
  passport.authenticate("jwt", { session: false }, (err: any, user: IUser | false, _info: any) => {
    if (err) {
      return next(new ServerError("Internal server error", httpStatus.INTERNAL_SERVER_ERROR));
    }
    if (!user) {
      return next(new ServerError("Access denied. Invalid or missing token.", httpStatus.UNAUTHORIZED));
    }
    req.user = user;
    next();
  })(req, res, next);
};

const isAdmin = (req: Request, _res: Response, next: NextFunction): void => {
  if (req.user?.role !== "admin") {
    return next(new ServerError("Access denied. Admin only.", httpStatus.FORBIDDEN));
  }
  next();
};

const allowedRoles = (...roles: string[]) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new ServerError("Access denied.", httpStatus.FORBIDDEN));
    }
    next();
  };
};

export { isAuth, isAdmin, allowedRoles };
