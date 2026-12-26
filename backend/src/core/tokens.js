import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { unauthorized } from './errors.js';

/** Every token is bound to one audience, so an owner token never opens a staff route. */
export const signToken = (subject, audience) =>
  jwt.sign({}, env.jwtSecret, { subject: String(subject), audience, expiresIn: '30d', algorithm: 'HS256' });

export const requireAudience = (audience) => (req, _res, next) => {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) return next(unauthorized());
  try {
    req.userId = jwt.verify(token, env.jwtSecret, { audience, algorithms: ['HS256'] }).sub;
    return next();
  } catch {
    return next(unauthorized());
  }
};
