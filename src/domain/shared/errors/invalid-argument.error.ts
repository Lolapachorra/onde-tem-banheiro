import { AppError } from './app.error';
import type { ErrorCode } from './error-code';

export class InvalidArgumentError extends AppError {
  constructor(message: string, errorCode?: ErrorCode) {
    super(message, 400, 'Invalid Argument', undefined, errorCode);
  }
}
