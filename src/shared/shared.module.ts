import { Module, Global } from '@nestjs/common';
import { CacheModule } from '@nestjs/cache-manager';
import * as redisStore from 'cache-manager-ioredis';
import { ConfigService } from '@nestjs/config';
import { RedisService } from './services';
import { redisConfig } from './config';

@Global()
@Module({
  imports: [
    CacheModule.registerAsync({
      imports: [],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        store: redisStore,
        ...redisConfig(config),
      }),
    }),
  ],
  exports: [RedisService],
  providers: [RedisService],
})
export class SharedModule {}
