import { ApiProperty } from '@nestjs/swagger';

/** Corpo devolvido pelo ValidationPipe quando a query ou o body não passam na validação. */
export class ValidationErrorResponseSchema {
  @ApiProperty({ example: ['radiusInMeters deve ser no máximo 25000'], type: [String] })
  message!: string[];

  @ApiProperty({ example: 'Bad Request' })
  error!: string;

  @ApiProperty({ example: 400 })
  statusCode!: number;
}
