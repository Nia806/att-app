/**
 * Zod validation middleware factory
 * @param {import('zod').ZodSchema} schema - Zod schema to validate against
 * @param {'body' | 'query' | 'params'} source - Request property to validate
 */
export function validate(schema, source = 'body') {
  return (req, res, next) => {
    const result = schema.safeParse(req[source]);

    if (!result.success) {
      const errors = result.error.flatten();
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.fieldErrors,
      });
    }

    req[source] = result.data;
    next();
  };
}
