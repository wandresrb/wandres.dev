export interface RateLimiter {
  limit(options: { key: string }): Promise<{ success: boolean }>;
}

export async function rateLimitResponse(
  limiter: RateLimiter | undefined,
  key: string,
): Promise<Response | null> {
  if (!limiter) return null;
  const { success } = await limiter.limit({ key });
  if (success) return null;
  return Response.json(
    { error: "rate_limited" },
    {
      status: 429,
      headers: { "Cache-Control": "no-store", "Retry-After": "60" },
    },
  );
}

export const clientIp = (request: Request) =>
  request.headers.get("cf-connecting-ip") ?? "unknown";
