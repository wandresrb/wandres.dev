// src/session-driver.ts — se evalua en runtime, no en el build
import type { SessionDriver } from 'astro';
import redisDriver from 'unstorage/drivers/redis';
import { REDIS_HOST, REDIS_PORT } from 'astro:env';

export default function (): SessionDriver {
  return redisDriver({ host: REDIS_HOST, port: REDIS_PORT });
}
