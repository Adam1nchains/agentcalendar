const TURNSTILE_VERIFY_URL =
  "https://challenges.cloudflare.com/turnstile/v0/siteverify";

type TurnstileVerifyPayload = {
  success?: boolean;
  "error-codes"?: string[];
};

export function isTurnstileConfigured() {
  return Boolean(process.env.TURNSTILE_SECRET_KEY?.trim());
}

export async function verifyTurnstileToken(token: string | null | undefined) {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();

  if (!secret) {
    return { ok: true, skipped: true, errorCodes: [] as string[] };
  }

  if (!token?.trim()) {
    return { ok: false, skipped: false, errorCodes: ["missing-input-response"] };
  }

  const body = new URLSearchParams();
  body.set("secret", secret);
  body.set("response", token.trim());

  try {
    const response = await fetch(TURNSTILE_VERIFY_URL, {
      method: "POST",
      body
    });

    if (!response.ok) {
      return { ok: false, skipped: false, errorCodes: ["verify-request-failed"] };
    }

    const payload = (await response.json().catch(() => null)) as
      | TurnstileVerifyPayload
      | null;

    return {
      ok: payload?.success === true,
      skipped: false,
      errorCodes: payload?.["error-codes"] ?? []
    };
  } catch {
    return { ok: false, skipped: false, errorCodes: ["verify-network-error"] };
  }
}
