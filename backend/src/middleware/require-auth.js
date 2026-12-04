import { getCurrentUser } from '../services/auth.service.js';
import { HttpError } from '../utils/http-error.js';

export async function requireAuth(request, _response, next) {
  try {
    const parts = (request.get('authorization') || '').trim().split(/\s+/);
    if (parts.length !== 2 || parts[0].toLowerCase() !== 'bearer' || !parts[1]) {
      throw new HttpError('Bearer token is required', 401);
    }
    request.user = await getCurrentUser(parts[1]);
    next();
  } catch (error) {
    next(error);
  }
}

export function requireRole(...roles) {
  return (request, _response, next) => {
    if (!request.user) return next(new HttpError('Authentication is required', 401));
    if (!roles.includes(request.user.role)) return next(new HttpError('You do not have permission to do this', 403));
    next();
  };
}
