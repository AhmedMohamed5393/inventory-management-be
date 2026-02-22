import { ConfigService } from '@nestjs/config';

export function redisConfig(configService: ConfigService) {
  return {
    host: configService.getOrThrow<string>('REDIS_HOST'),
    port: +configService.getOrThrow<string>('REDIS_PORT'),
    ttl: +configService.getOrThrow<string>('REDIS_TTL'),
    isGlobal: true,
  };
}
