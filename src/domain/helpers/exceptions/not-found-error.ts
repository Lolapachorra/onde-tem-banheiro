import { StatusCodeEnum } from '../enums/status-code.enum';
import { AppError } from './';

export class NotFoundError extends AppError {
  constructor(message: string, previousError?: Error) {
    super(message, StatusCodeEnum.NOT_FOUND, previousError);
  }
}
