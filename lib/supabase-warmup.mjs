import { timingSafeEqual } from "node:crypto";

const REQUEST_TIMEOUT_MS = 8_000;
const MIN_CRON_SECRET_BYTES = 32;
const RESEND_EMAILS_URL = "https://api.resend.com/emails";

function jsonResponse(body, status) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

function hasValidBearerToken(request, secret) {
  const match = /^Bearer ([^\s]+)$/i.exec(
    request.headers.get("authorization") ?? ""
  );
  if (!match) return false;

  const token = Buffer.from(match[1]);
  const expected = Buffer.from(secret);
  return token.length === expected.length && timingSafeEqual(token, expected);
}

async function sendNotification(env, ping, fetchImpl, logger) {
  const apiKey = env.RESEND_API_KEY;
  const from = env.WARMUP_EMAIL_FROM;
  const to = env.WARMUP_EMAIL_TO;
  if (!apiKey || !from || !to) {
    logger.error(
      "Supabase warmup notification not sent: email configuration missing"
    );
    return { sent: false, error: "Email configuration missing" };
  }

  const pingStatus = ping.success ? "succeeded" : "failed";
  try {
    const response = await fetchImpl(RESEND_EMAILS_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        subject: `Supabase warmup ping ${pingStatus}`,
        text: [
          `Supabase warmup ping ${pingStatus}.`,
          `Checked at: ${new Date().toISOString()}`,
          ping.upstreamStatus
            ? `Supabase HTTP status: ${ping.upstreamStatus}`
            : "",
        ]
          .filter(Boolean)
          .join("\n"),
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });

    if (!response.ok) {
      logger.error(
        `Supabase warmup email notification failed: HTTP ${response.status}`
      );
      return {
        sent: false,
        error: "Email delivery failed",
        upstreamStatus: response.status,
      };
    }

    return { sent: true };
  } catch {
    logger.error(
      "Supabase warmup email notification failed: network error or timeout"
    );
    return { sent: false, error: "Email delivery failed" };
  }
}

/**
 * @param {Request} request
 * @param {{
 *   env?: Record<string, string | undefined>,
 *   fetchImpl?: typeof fetch,
 *   logger?: Pick<Console, "error">
 * }} [options]
 */
export async function handleSupabaseWarmup(
  request,
  { env = process.env, fetchImpl = fetch, logger = console } = {}
) {
  const cronSecret = env.CRON_SECRET;
  if (
    !cronSecret ||
    Buffer.byteLength(cronSecret, "utf8") < MIN_CRON_SECRET_BYTES
  ) {
    return jsonResponse({ error: "Warmup configuration missing" }, 503);
  }

  if (!hasValidBearerToken(request, cronSecret)) {
    return jsonResponse({ error: "Unauthorized" }, 401);
  }

  const supabaseUrl = env.SUPABASE_URL;
  const supabaseKey =
    env.SUPABASE_ANON_KEY || env.SUPABASE_PUBLISHABLE_KEY;
  if (!supabaseUrl || !supabaseKey) {
    return jsonResponse({ error: "Warmup configuration missing" }, 503);
  }

  const pingUrl = new URL(
    "/rest/v1/readings?select=timestamp&limit=1",
    supabaseUrl
  );

  let ping;
  try {
    const response = await fetchImpl(pingUrl, {
      method: "GET",
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
        Accept: "application/json",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });

    if (!response.ok) {
      logger.error(`Supabase warmup ping failed: HTTP ${response.status}`);
      ping = { success: false, upstreamStatus: response.status };
    } else {
      ping = { success: true };
    }
  } catch {
    logger.error("Supabase warmup ping failed: network error or timeout");
    ping = { success: false };
  }

  const notification = await sendNotification(env, ping, fetchImpl, logger);
  const status = ping.success ? 200 : 502;
  return jsonResponse(
    {
      ping,
      notification,
      ...(ping.success ? {} : { error: "Supabase request failed" }),
    },
    status
  );
}
