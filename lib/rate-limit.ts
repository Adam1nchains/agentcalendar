type RateLimitBucket = {
  count: number;
  resetAt: number;
};

type RateLimitResult = {
  ok: boolean;
  limit: number;
  remaining: number;
  resetAt: number;
  retryAfterSeconds: number;
};

const buckets = new Map<string, RateLimitBucket>();

function cleanupExpiredBuckets(now: number) {
  for (const [key, bucket] of buckets.entries()) {
    if (bucket.resetAt <= now) {
      buckets.delete(key);
    }
  }
}

function getClientIp(request: Request) {
  const forwardedFor = request.headers.get("x-forwarded-for");

  if (forwardedFor) {
    return forwardedFor.split(",")[0]?.trim() || "unknown";
  }

  const realIp = request.headers.get("x-real-ip");
  return realIp?.trim() || "unknown";
}

export function applyRateLimit(options: {
  key: string;
  request: Request;
  limit: number;
  windowMs: number;
}) {
  const now = Date.now();
  cleanupExpiredBuckets(now);

  const clientIp = getClientIp(options.request);
  const bucketKey = `${options.key}:${clientIp}`;
  const existing = buckets.get(bucketKey);

  if (!existing || existing.resetAt <= now) {
    const next: RateLimitBucket = {
      count: 1,
      resetAt: now + options.windowMs
    };

    buckets.set(bucketKey, next);

    const result: RateLimitResult = {
      ok: true,
      limit: options.limit,
      remaining: Math.max(0, options.limit - 1),
      resetAt: next.resetAt,
      retryAfterSeconds: Math.ceil(options.windowMs / 1000)
    };

    return result;
  }

  existing.count += 1;
  buckets.set(bucketKey, existing);

  const remaining = Math.max(0, options.limit - existing.count);
  const retryAfterSeconds = Math.max(
    1,
    Math.ceil((existing.resetAt - now) / 1000)
  );

  const result: RateLimitResult = {
    ok: existing.count <= options.limit,
    limit: options.limit,
    remaining,
    resetAt: existing.resetAt,
    retryAfterSeconds
  };

  return result;
}

export function rateLimitHeaders(result: RateLimitResult) {
  return {
    "X-RateLimit-Limit": String(result.limit),
    "X-RateLimit-Remaining": String(result.remaining),
    "X-RateLimit-Reset": String(Math.floor(result.resetAt / 1000)),
    "Retry-After": String(result.retryAfterSeconds)
  };
}
