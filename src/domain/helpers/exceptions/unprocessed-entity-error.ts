import { StatusCodeEnum } from '../enums/status-code.enum';
import { AppError } from './';

export class UnprocessedEntityError extends AppError {
  private errors: string[];

  constructor(errors: string[]) {
    super('', StatusCodeEnum.UNPROCESSABLE_ENTITY);
    this.errors = errors || [];
  }

  getErrors() {
    return this.errors;
  }
}
