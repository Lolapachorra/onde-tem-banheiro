import { StatusCodeEnum } from '../enums/status-code.enum';
import { AppError } from './';

export class UnauthenticatedError extends AppError {
  constructor(message: string = 'Unauthorized.') {
    super(message, StatusCodeEnum.UNAUTHORIZED);
  }
}
