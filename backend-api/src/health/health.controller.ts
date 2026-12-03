import {
  Controller,
  Get,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Controller('health')
export class HealthController {
  private readonly logger = new Logger(HealthController.name);

  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async check() {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
    } catch (error) {
      const errorName = error instanceof Error ? error.name : 'UnknownError';
      this.logger.error(
        `Turso database health check failed (${errorName}). Check TURSO_DATABASE_URL, TURSO_AUTH_TOKEN, and the database connection.`,
      );
      throw new ServiceUnavailableException(
        'Database connection failed. Check TURSO_DATABASE_URL, TURSO_AUTH_TOKEN, and the Turso database connection.',
      );
    }

    return {
      status: 'ok',
      database: 'connected',
    };
  }
}
