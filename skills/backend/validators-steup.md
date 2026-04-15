# Validators Schema Pattern

```js
export const createInventorySchema = Joi.object({
  body: Joi.object({
    variant: objectId().required().messages({
      "string.base": "Variant ID must be a valid ObjectId",
      "any.invalid": "Variant ID must be a valid ObjectId",
      "any.required": "Variant ID is required",
    }),
    sku: Joi.string().trim().required().messages({
      "string.base": "SKU must be a string",
      "string.empty": "SKU is required",
      "any.required": "SKU is required",
    }),
    stock: Joi.number().integer().min(0).optional().messages({
      "number.base": "Stock must be a number",
      "number.integer": "Stock must be an integer",
      "number.min": "Stock cannot be negative",
    }),
    lowStockThreshold: Joi.number().integer().min(0).optional().messages({
      "number.base": "lowStockThreshold must be a number",
      "number.integer": "lowStockThreshold must be an integer",
      "number.min": "lowStockThreshold cannot be negative",
    }),
  }),
});
```

- You can pass body, params, query

- Middleware function to validate input

```js

import { NextFunction, Request, Response } from "express";
import httpStatus from "http-status";
import Joi, { ObjectSchema } from "joi";

const formatErrors = (details: Joi.ValidationErrorItem[]) =>
  details.map((d) => ({
    field: d.path.slice(1).join("."),
    message: d.message.replace(/"/g, ""),
  }));

export const validate = (schema: ObjectSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const { error, value } = schema.validate(
      { body: req.body, params: req.params, query: req.query },
      { abortEarly: false, stripUnknown: true },
    );

    if (error) {
      return res.status(httpStatus.BAD_REQUEST).json({
        success: false,
        message: formatErrors(error.details),
      });
    }

    if (req.body) Object.assign(req.body, value);
    if (req.params) Object.assign(req.params, value);
    if (req.query) Object.assign(req.query, value);
    return next();
  };
};
```
