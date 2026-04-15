import { NextFunction, Request, Response } from "express";
import httpStatus from "http-status";

import { logger, ServerError } from "@utils";

const errorHandler = (err: Error, _req: Request, res: Response, _next: NextFunction): void => {
  let statusCode: number = httpStatus.INTERNAL_SERVER_ERROR;
  let message = "Internal server error";
  let details: unknown = undefined;

  if (err instanceof ServerError) {
    statusCode = err.statusCode;
    message = err.message;
    details = err.context?.details;
  }

  logger.error(message, { error: err.message, stack: err.stack });

  const response: Record<string, unknown> = {
    success: false,
    message,
  };

  if (details) {
    response.details = details;
  }

  res.status(statusCode).json(response);
};

export { errorHandler };
