import { AppError } from "./";

export class HttpError extends AppError {
  constructor(message: string, httpStatus: number, previous?: Error) {
    super(message, httpStatus, previous);
  }
}
