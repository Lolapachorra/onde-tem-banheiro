import { StatusCodeEnum } from '../enums/status-code.enum';
import { AppError } from './';

export class DatabaseError extends AppError {
  constructor(message: string, previousError?: Error) {
    super(message, StatusCodeEnum.INTERNAL_SERVER_ERROR, previousError);
  }
}
