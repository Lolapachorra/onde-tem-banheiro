import { AppError } from './app.error';
import type { ErrorCode } from './error-code';

export class NotFoundError extends AppError {
  constructor(message = 'Resource not found', errorCode?: ErrorCode) {
    super(message, 404, 'Not Found', undefined, errorCode);
  }
}
