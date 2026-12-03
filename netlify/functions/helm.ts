import crypto from "node:crypto";

const CHALLENGE_TTL_MS = 5 * 60 * 1000; // 5 minutes
const SESSION_TTL_MS = 4 * 60 * 60 * 1000; // 4 hours

function jsonResponse(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

function getEnvPassword(): string {
  return (process.env.HELM_ADMIN_PASSWORD || "").trim();
}

function getSigningSecret(): string | null {
  const explicit = (process.env.HELM_SESSION_SECRET || "").trim();
  if (explicit.length >= 16) return explicit;

  const adminPass = getEnvPassword();
  if (!adminPass) return null;

  return crypto
    .createHmac("sha256", "growth-hive-helm-signing-v1")
    .update(adminPass)
    .digest("hex");
}

function signPayload(payload: string, secret: string): string {
  return crypto.createHmac("sha256", secret).update(payload).digest("hex");
}

function timingSafeHexEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function timingSafePasswordEqual(candidate: string, expected: string): boolean {
  const hashA = crypto.createHash("sha256").update(candidate, "utf8").digest();
  const hashB = crypto.createHash("sha256").update(expected, "utf8").digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function verifyHumanChallenge(
  secret: string,
  challengeToken: unknown,
  answer: unknown,
  sliderVerified: unknown
): boolean {
  if (sliderVerified !== true) return false;
  if (
    typeof challengeToken !== "string" ||
    (typeof answer !== "string" && typeof answer !== "number")
  ) {
    return false;
  }

  const parts = challengeToken.split(".");
  if (parts.length !== 2) return false;

  const [encodedPayload, signature] = parts;
  const expectedSig = signPayload(encodedPayload, secret);
  if (!timingSafeHexEqual(signature, expectedSig)) return false;

  try {
    const parsed = JSON.parse(
      Buffer.from(encodedPayload, "base64url").toString("utf8")
    ) as {
      expected: number;
      issuedAt: number;
      exp: number;
    };
    const now = Date.now();
    if (now > parsed.exp) return false;
    if (now - parsed.issuedAt < 800) return false;

    const numericAnswer = Number(String(answer).trim());
    return Number.isFinite(numericAnswer) && numericAnswer === parsed.expected;
  } catch {
    return false;
  }
}

function issueStatelessSessionToken(secret: string): string {
  const now = Date.now();
  const encoded = Buffer.from(
    JSON.stringify({
      sub: "helm_operator",
      iat: now,
      exp: now + SESSION_TTL_MS,
      nonce: crypto.randomBytes(12).toString("hex"),
    })
  ).toString("base64url");

  const sig = signPayload(encoded, secret);
  return `${encoded}.${sig}`;
}

function verifyStatelessSessionToken(authHeader: string | null, secret: string): boolean {
  if (!authHeader || !authHeader.startsWith("Bearer ")) return false;
  const token = authHeader.slice(7).trim();
  const parts = token.split(".");
  if (parts.length !== 2) return false;

  const [encoded, signature] = parts;
  const expectedSig = signPayload(encoded, secret);
  if (!timingSafeHexEqual(signature, expectedSig)) return false;

  try {
    const parsed = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as {
      sub?: string;
      exp?: number;
    };
    return parsed.sub === "helm_operator" && typeof parsed.exp === "number" && Date.now() <= parsed.exp;
  } catch {
    return false;
  }
}

function extractAction(pathname: string): string {
  const cleaned = pathname.replace(/\/+$/, "");
  const segments = cleaned.split("/").filter(Boolean);
  return segments[segments.length - 1] || "";
}

export default async function handler(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const action = extractAction(url.pathname);
  const method = req.method.toUpperCase();
  const envPassword = getEnvPassword();
  const secret = getSigningSecret();

  if (method === "GET" && action === "status") {
    return jsonResponse({
      configured: Boolean(envPassword),
      mode: envPassword ? "env" : "env_required",
    });
  }

  if (method === "GET" && action === "challenge") {
    if (!secret) {
      return jsonResponse(
        { error: "HELM_ADMIN_PASSWORD is not configured in Netlify environment variables." },
        503
      );
    }

    const a = crypto.randomInt(4, 15);
    const b = crypto.randomInt(3, 12);
    const useMultiply = crypto.randomInt(0, 2) === 1 && a <= 9 && b <= 9;
    const prompt = useMultiply ? `${a} × ${b}` : `${a} + ${b}`;
    const expected = useMultiply ? a * b : a + b;
    const now = Date.now();

    const encodedPayload = Buffer.from(
      JSON.stringify({
        expected,
        issuedAt: now,
        exp: now + CHALLENGE_TTL_MS,
        nonce: crypto.randomBytes(8).toString("hex"),
      })
    ).toString("base64url");

    const signature = signPayload(encodedPayload, secret);
    return jsonResponse({
      prompt,
      challengeToken: `${encodedPayload}.${signature}`,
    });
  }

  if (method === "POST" && action === "verify") {
    if (!envPassword || !secret) {
      return jsonResponse(
        { error: "HELM_ADMIN_PASSWORD is not configured in Netlify environment variables." },
        503
      );
    }

    let body: Record<string, unknown>;
    try {
      body = (await req.json()) as Record<string, unknown>;
    } catch {
      return jsonResponse({ error: "Invalid request payload." }, 400);
    }

    const { password, challengeToken, challengeAnswer, sliderVerified } = body;

    if (!verifyHumanChallenge(secret, challengeToken, challengeAnswer, sliderVerified)) {
      return jsonResponse(
        { error: "Human verification check failed or expired. Refresh the challenge and try again." },
        400
      );
    }

    if (typeof password !== "string" || password.length === 0 || password.length > 128) {
      return jsonResponse({ error: "Invalid credentials." }, 401);
    }

    if (!timingSafePasswordEqual(password.trim(), envPassword)) {
      return jsonResponse({ error: "Incorrect password. Access denied." }, 401);
    }

    const token = issueStatelessSessionToken(secret);
    return jsonResponse({ success: true, token });
  }

  if (method === "POST" && action === "claim") {
    return jsonResponse(
      {
        error:
          "Set HELM_ADMIN_PASSWORD in Netlify Site configuration -> Environment variables and redeploy to activate /helm.",
      },
      409
    );
  }

  if (method === "GET" && action === "session") {
    if (!secret || !verifyStatelessSessionToken(req.headers.get("authorization"), secret)) {
      return jsonResponse({ authenticated: false }, 401);
    }
    return jsonResponse({ authenticated: true });
  }

  if (method === "POST" && action === "logout") {
    return jsonResponse({ success: true });
  }

  return jsonResponse({ error: "Not found" }, 404);
}

export const config = {
  path: "/api/helm/*",
};
