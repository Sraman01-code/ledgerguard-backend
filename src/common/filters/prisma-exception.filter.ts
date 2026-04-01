import {
  ArgumentsHost,
  Catch,
  ConflictException,
  ExceptionFilter,
  HttpStatus,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { Response } from 'express';

@Catch(Prisma.PrismaClientKnownRequestError)
export class PrismaExceptionFilter implements ExceptionFilter {
  catch(exception: Prisma.PrismaClientKnownRequestError, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse<Response>();

    const mappedException = this.mapException(exception);
    response.status(mappedException.getStatus()).json({
      statusCode: mappedException.getStatus(),
      message: mappedException.message,
      error: mappedException.name,
    });
  }

  private mapException(exception: Prisma.PrismaClientKnownRequestError) {
    switch (exception.code) {
      case 'P2002': {
        const targets = Array.isArray(exception.meta?.target)
          ? exception.meta.target.join(', ')
          : 'field';
        return new ConflictException(`A record with the same ${targets} already exists.`);
      }
      case 'P2025':
        return new NotFoundException('Requested resource was not found.');
      default:
        return {
          getStatus: () => HttpStatus.BAD_REQUEST,
          message: exception.message,
          name: 'BadRequestException',
        };
    }
  }
}
