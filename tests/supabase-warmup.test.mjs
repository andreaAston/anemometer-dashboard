import assert from "node:assert/strict";
import test from "node:test";
import { handleSupabaseWarmup } from "../lib/supabase-warmup.mjs";

const env = {
  CRON_SECRET: "a-strong-test-cron-secret-with-at-least-32-bytes",
  SUPABASE_URL: "https://example.supabase.co",
  SUPABASE_ANON_KEY: "test-anon-key",
  RESEND_API_KEY: "test-resend-key",
  WARMUP_EMAIL_FROM: "warmup@example.com",
  WARMUP_EMAIL_TO: "recipient@example.com",
};

function request(authorization) {
  return new Request("https://dashboard.example.com/api/cron/supabase-warmup", {
    headers: authorization ? { authorization } : {},
  });
}

test("rejects unauthorized requests without contacting Supabase", async () => {
  let fetchCalled = false;
  const response = await handleSupabaseWarmup(request("Bearer wrong"), {
    env,
    fetchImpl: async () => {
      fetchCalled = true;
      return new Response(null, { status: 200 });
    },
  });

  assert.equal(response.status, 401);
  assert.equal(fetchCalled, false);
  assert.equal(response.headers.get("Cache-Control"), "no-store");
});

test("reports missing Supabase configuration without making a request", async () => {
  let fetchCalled = false;
  const response = await handleSupabaseWarmup(
    request(`Bearer ${env.CRON_SECRET}`),
    {
      env: { ...env, SUPABASE_URL: undefined },
      fetchImpl: async () => {
        fetchCalled = true;
        return new Response(null, { status: 200 });
      },
    }
  );

  assert.equal(response.status, 503);
  assert.equal(fetchCalled, false);
});

test("rejects a weak cron secret as missing server configuration", async () => {
  const response = await handleSupabaseWarmup(request("Bearer short"), {
    env: { ...env, CRON_SECRET: "short" },
  });

  assert.equal(response.status, 503);
});

test("performs a small uncached read-only ping with the server anon key", async () => {
  const fetchCalls = [];
  const response = await handleSupabaseWarmup(
    request(`Bearer ${env.CRON_SECRET}`),
    {
      env,
      fetchImpl: async (...args) => {
        fetchCalls.push(args);
        return new Response("[]", { status: 200 });
      },
    }
  );

  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    ping: { success: true },
    notification: { sent: true },
  });
  assert.equal(
    fetchCalls[0][0].toString(),
    "https://example.supabase.co/rest/v1/readings?select=timestamp&limit=1"
  );
  assert.equal(fetchCalls[0][1].method, "GET");
  assert.equal(fetchCalls[0][1].cache, "no-store");
  assert.equal(fetchCalls[0][1].headers.apikey, env.SUPABASE_ANON_KEY);
  assert.equal(fetchCalls[1][0], "https://api.resend.com/emails");
  assert.equal(fetchCalls[1][1].method, "POST");
  assert.equal(
    fetchCalls[1][1].headers.Authorization,
    `Bearer ${env.RESEND_API_KEY}`
  );
  assert.deepEqual(JSON.parse(fetchCalls[1][1].body).to, [
    env.WARMUP_EMAIL_TO,
  ]);
});

test("reports a failed Supabase response separately as a ping failure", async () => {
  const logged = [];
  let requestCount = 0;
  const response = await handleSupabaseWarmup(
    request(`Bearer ${env.CRON_SECRET}`),
    {
      env,
      fetchImpl: async () => {
        requestCount += 1;
        return new Response(null, { status: requestCount === 1 ? 503 : 200 });
      },
      logger: { error: (message) => logged.push(message) },
    }
  );

  assert.equal(response.status, 502);
  assert.deepEqual(await response.json(), {
    ping: { success: false, upstreamStatus: 503 },
    notification: { sent: true },
    error: "Supabase request failed",
  });
  assert.deepEqual(logged, ["Supabase warmup ping failed: HTTP 503"]);
});

test("reports email delivery failure without changing successful ping result", async () => {
  const logged = [];
  const response = await handleSupabaseWarmup(
    request(`Bearer ${env.CRON_SECRET}`),
    {
      env,
      fetchImpl: async (url) =>
        new Response(null, {
          status: url === "https://api.resend.com/emails" ? 503 : 200,
        }),
      logger: { error: (message) => logged.push(message) },
    }
  );

  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    ping: { success: true },
    notification: {
      sent: false,
      error: "Email delivery failed",
      upstreamStatus: 503,
    },
  });
  assert.deepEqual(logged, [
    "Supabase warmup email notification failed: HTTP 503",
  ]);
});

test("reports missing email configuration without changing successful ping result", async () => {
  const response = await handleSupabaseWarmup(
    request(`Bearer ${env.CRON_SECRET}`),
    {
      env: { ...env, RESEND_API_KEY: undefined },
      fetchImpl: async () => new Response("[]", { status: 200 }),
      logger: { error: () => {} },
    }
  );

  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    ping: { success: true },
    notification: { sent: false, error: "Email configuration missing" },
  });
});
