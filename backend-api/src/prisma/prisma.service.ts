import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaLibSql } from '@prisma/adapter-libsql';
import { PrismaClient } from '../generated/prisma/client.js';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleDestroy {
  constructor(config: ConfigService) {
    const url = config.getOrThrow<string>('TURSO_DATABASE_URL');
    const authToken = config.getOrThrow<string>('TURSO_AUTH_TOKEN');

    super({
      adapter: new PrismaLibSql({ url, authToken }),
    });
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
