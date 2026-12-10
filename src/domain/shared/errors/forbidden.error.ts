import { AppError } from './app.error';
import type { ErrorCode } from './error-code';

export class ForbiddenError extends AppError {
  constructor(message = 'Forbidden.', errorCode?: ErrorCode) {
    super(message, 403, 'Forbidden', undefined, errorCode);
  }
}
