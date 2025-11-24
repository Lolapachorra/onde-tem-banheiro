import { StatusCodeEnum } from '../enums/status-code.enum';
import { AppError } from './';

export class ForbiddenError extends AppError {
  constructor(message: string = 'Unauthorized.') {
    super(message, StatusCodeEnum.FORBIDDEN);
  }
}
