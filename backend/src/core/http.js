import multer from 'multer';
import { fieldErrors } from '@merawall/shared';
import { Refusal } from '@merawall/platform';
import { AppError, badRequest } from './errors.js';

export function parse(schema, input) {
  const result = schema.safeParse(input);
  if (!result.success) throw badRequest('Please check the highlighted details', fieldErrors(result.error));
  return result.data;
}

export function errorHandler(err, _req, res, _next) {
  if (err instanceof Refusal) return res.status(err.status).json({ error: { code: 'REFUSED', message: err.message, fields: err.fields } });
  if (err instanceof AppError) {
    return res.status(err.status).json({ error: { code: err.code, message: err.message, fields: err.fields } });
  }
  if (err instanceof multer.MulterError) {
    const message = err.code === 'LIMIT_FILE_SIZE' ? 'File is too large' : 'Upload could not be read';
    return res.status(400).json({ error: { code: 'UPLOAD', message } });
  }
  if (err.type === 'entity.parse.failed' || err.type === 'entity.too.large') {
    return res.status(err.status).json({ error: { code: 'BAD_REQUEST', message: 'Request could not be read' } });
  }
  console.error(err);
  return res.status(500).json({ error: { code: 'INTERNAL', message: 'Something went wrong. Please try again.' } });
}
