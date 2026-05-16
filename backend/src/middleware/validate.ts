import { Request, Response, NextFunction } from 'express';
import { AnyZodObject, ZodError } from 'zod';
import { HTTP_STATUS, MESSAGES } from '../constants';

type ValidateTarget = 'body' | 'query' | 'params';

/**
 * Zod validation middleware factory.
 * Validates request body, query, or params against a Zod schema.
 */
export const validate = (
  schema: AnyZodObject,
  target: ValidateTarget = 'body',
) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      const parsed = schema.parse(req[target]);

      // Attach parsed (coerced) data back
      if (target === 'body') req.body = parsed;
      if (target === 'query') req.query = parsed as typeof req.query;
      if (target === 'params') req.params = parsed as typeof req.params;

      next();
    } catch (err) {
      if (err instanceof ZodError) {
        const errors = err.errors.map((e) => ({
          field: e.path.join('.'),
          message: e.message,
        }));
        res.status(HTTP_STATUS.UNPROCESSABLE).json({
          success: false,
          message: MESSAGES.VALIDATION_ERROR,
          errors,
        });
        return;
      }
      next(err);
    }
  };
};
