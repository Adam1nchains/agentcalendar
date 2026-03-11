function sanitizeHost(value: string | null) {
  if (!value) {
    return null;
  }

  return value.split(",")[0]?.trim() || null;
}

export function getPublicOrigin(request: Request) {
  const forwardedHost = sanitizeHost(request.headers.get("x-forwarded-host"));
  const forwardedProto = sanitizeHost(request.headers.get("x-forwarded-proto"));

  if (forwardedHost) {
    return `${forwardedProto || "https"}://${forwardedHost}`;
  }

  return new URL(request.url).origin;
}

export function getPublicUrl(request: Request, path: string) {
  return new URL(path, getPublicOrigin(request));
}
