import { Request, Response, NextFunction } from "express";
import httpStatus from "http-status";
import Joi, { ObjectSchema } from "joi";
import { ServerError } from "@utils";

const formatErrors = (details: Joi.ValidationErrorItem[]) =>
  details.map((d) => ({
    field: d.path.slice(1).join("."),
    message: d.message.replace(/"/g, ""),
  }));

const validate = (schema: ObjectSchema) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    const { error, value } = schema.validate(
      { body: req.body, params: req.params, query: req.query },
      { abortEarly: false, stripUnknown: true }
    );

    if (error) {
      throw new ServerError("Validation failed", httpStatus.BAD_REQUEST, {
        details: formatErrors(error.details),
      });
    }
    if (req.body) Object.assign(req.body, value);
    if (req.params) Object.assign(req.params, value);
    if (req.query) Object.assign(req.query, value);
    return next();
  };
};

export { validate };
