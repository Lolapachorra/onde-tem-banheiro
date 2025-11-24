import { StatusCodeEnum } from '../enums/status-code.enum';
import { AppError } from './';

export class TooManyRequestError extends AppError {
  constructor(message: string, previousError?: Error) {
    super(message, StatusCodeEnum.TOO_MANY_REQUESTS, previousError);
  }
}
