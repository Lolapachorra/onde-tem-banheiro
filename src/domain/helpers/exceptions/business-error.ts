import { StatusCodeEnum } from '../enums/status-code.enum';
import { AppError } from './';

export class BusinessError extends AppError {
  private appInternalCode: number;

  constructor(message: string, appInternalCode: number, previousError?: Error) {
    super(message, StatusCodeEnum.BAD_REQUEST, previousError);
    this.appInternalCode = appInternalCode;
  }

  public getAppInternalCode() {
    return this.appInternalCode;
  }
}
