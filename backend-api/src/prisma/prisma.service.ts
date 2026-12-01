import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaLibSql } from '@prisma/adapter-libsql';
import { PrismaClient } from '../generated/prisma/client.js';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleDestroy {
  constructor(config: ConfigService) {
    const url = config.get<string>(
      'SQLITE_DATABASE_URL',
      'file:./prisma/dev.db',
    );

    super({
      adapter: new PrismaLibSql({ url }),
    });
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
