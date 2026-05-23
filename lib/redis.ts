import { Redis } from '@upstash/redis'
import { Ratelimit } from '@upstash/ratelimit'

export const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
})

// 10 requests per 10 seconds per IP
export const ratelimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(10, '10 s'),
  analytics: true,
})

export const CACHE_KEYS = {
  dashboard: (clinicaId: string) => `dashboard:${clinicaId}`,
  aparelhos: (clinicaId: string, date: string) => `aparelhos:${clinicaId}:${date}`,
  disponibilidade: (professorId: string, date: string) => `disp:${professorId}:${date}`,
} as const
