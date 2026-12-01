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
        `SQLite health check failed (${errorName}). Check SQLITE_DATABASE_URL and file permissions.`,
      );
      throw new ServiceUnavailableException(
        'Database connection failed. Check SQLITE_DATABASE_URL and that the database directory is writable.',
      );
    }

    return {
      status: 'ok',
      database: 'connected',
    };
  }
}
