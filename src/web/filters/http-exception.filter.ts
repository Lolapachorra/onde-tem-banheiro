import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';
import { AppError } from 'src/domain/helpers/exceptions/app-error';

interface ErrorResponse {
  error: string;
  status: number;
  message: string;
}

interface HttpExceptionResponse {
  message: string | string[];
  error?: string;
  statusCode?: number;
}

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    const errorResponse = this.buildErrorResponse(exception);

    this.logError(exception, errorResponse);

    response.status(errorResponse.status).json(errorResponse);
  }

  private buildErrorResponse(exception: unknown): ErrorResponse {
    if (exception instanceof AppError) {
      return this.handleAppError(exception);
    }

    if (exception instanceof HttpException) {
      return this.handleHttpException(exception);
    }

    if (exception instanceof Error) {
      return this.handleGenericError(exception);
    }

    return this.handleUnknownError();
  }

  private handleAppError(exception: AppError): ErrorResponse {
    return {
      error: exception.constructor.name,
      status: exception.getStatusCode(),
      message: exception.message,
    };
  }

  private handleHttpException(exception: HttpException): ErrorResponse {
    const exceptionResponse = exception.getResponse();
    const message = this.extractHttpExceptionMessage(
      exceptionResponse as string | HttpExceptionResponse,
    );

    return {
      error: exception.constructor.name,
      status: exception.getStatus(),
      message,
    };
  }

  private handleGenericError(exception: Error): ErrorResponse {
    return {
      error: 'InternalServerError',
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      message: exception.message || 'Erro interno do servidor',
    };
  }

  private handleUnknownError(): ErrorResponse {
    return {
      error: 'UnknownError',
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      message: 'Erro desconhecido',
    };
  }

  private extractHttpExceptionMessage(
    response: string | HttpExceptionResponse,
  ): string {
    if (typeof response === 'string') {
      return response;
    }

    if (Array.isArray(response.message)) {
      return response.message.join(', ');
    }

    return response.message || 'Erro na requisição';
  }

  private logError(exception: unknown, errorResponse: ErrorResponse): void {
    console.error('[Exception Filter]', {
      error: errorResponse.error,
      status: errorResponse.status,
      message: errorResponse.message,
      stack: exception instanceof Error ? exception.stack : undefined,
    });
  }
}
