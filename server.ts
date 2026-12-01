import express from "express";
import path from "path";
import crypto from "crypto";
import { createServer as createViteServer } from "vite";

// In-memory cryptographic signing secret for short-lived challenges & bearer sessions
const SIGNING_SECRET = process.env.HELM_SESSION_SECRET || crypto.randomBytes(32).toString("hex");

// In-memory first-run claimed password hash (only used when HELM_ADMIN_PASSWORD env var is unset)
let claimedPasswordHash: { salt: string; hash: string } | null = null;

// Active bearer sessions (token -> expiresAtMs)
const activeSessions = new Map<string, number>();

// Basic rate limiting per IP for /api/helm auth attempts
const authAttempts = new Map<string, { count: number; resetAt: number }>();

const SESSION_TTL_MS = 4 * 60 * 60 * 1000; // 4 hours
const CHALLENGE_TTL_MS = 5 * 60 * 1000; // 5 minutes

function signValue(payload: string): string {
  return crypto.createHmac("sha256", SIGNING_SECRET).update(payload).digest("hex");
}

function timingSafeStringEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function hashPassword(password: string): { salt: string; hash: string } {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return { salt, hash: derived };
}

function verifyClaimedPassword(password: string, stored: { salt: string; hash: string }): boolean {
  const derived = crypto.scryptSync(password, stored.salt, 64).toString("hex");
  return timingSafeStringEqual(derived, stored.hash);
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const record = authAttempts.get(ip);
  if (!record || now > record.resetAt) {
    authAttempts.set(ip, { count: 1, resetAt: now + 15 * 60 * 1000 });
    return false;
  }
  record.count += 1;
  return record.count > 20;
}

function verifyHumanChallenge(challengeToken: unknown, answer: unknown, sliderVerified: unknown): boolean {
  if (sliderVerified !== true) return false;
  if (typeof challengeToken !== "string" || (typeof answer !== "string" && typeof answer !== "number")) {
    return false;
  }

  const parts = challengeToken.split(".");
  if (parts.length !== 2) return false;

  const [encodedPayload, signature] = parts;
  const expectedSig = signValue(encodedPayload);
  if (!timingSafeStringEqual(signature, expectedSig)) return false;

  try {
    const parsed = JSON.parse(Buffer.from(encodedPayload, "base64url").toString("utf8")) as {
      expected: number;
      exp: number;
      issuedAt: number;
    };
    const now = Date.now();
    if (now > parsed.exp) return false;
    // Basic human timing check: reject instantaneous automated submissions (< 800ms)
    if (now - parsed.issuedAt < 800) return false;
    const numericAnswer = Number(String(answer).trim());
    return Number.isFinite(numericAnswer) && numericAnswer === parsed.expected;
  } catch {
    return false;
  }
}

function issueSessionToken(): string {
  const token = crypto.randomBytes(32).toString("hex");
  activeSessions.set(token, Date.now() + SESSION_TTL_MS);
  return token;
}

function isValidSession(authHeader: string | undefined): boolean {
  if (!authHeader || !authHeader.startsWith("Bearer ")) return false;
  const token = authHeader.slice(7).trim();
  const expiresAt = activeSessions.get(token);
  if (!expiresAt) return false;
  if (Date.now() > expiresAt) {
    activeSessions.delete(token);
    return false;
  }
  return true;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "100kb" }));

  // =========================================================================
  // /helm PRIVATE OPERATOR PORTAL AUTH & HUMAN VERIFICATION ROUTES
  // =========================================================================

  app.get("/api/helm/status", (_req, res) => {
    const envConfigured = Boolean(process.env.HELM_ADMIN_PASSWORD && process.env.HELM_ADMIN_PASSWORD.trim().length > 0);
    res.json({
      configured: envConfigured || Boolean(claimedPasswordHash),
      mode: envConfigured ? "env" : claimedPasswordHash ? "claimed" : "unclaimed",
    });
  });

  app.get("/api/helm/challenge", (_req, res) => {
    const a = crypto.randomInt(4, 15);
    const b = crypto.randomInt(3, 12);
    const useMultiply = crypto.randomInt(0, 2) === 1 && a <= 9 && b <= 9;
    const prompt = useMultiply ? `${a} × ${b}` : `${a} + ${b}`;
    const expected = useMultiply ? a * b : a + b;
    const now = Date.now();

    const payload = Buffer.from(
      JSON.stringify({
        expected,
        issuedAt: now,
        exp: now + CHALLENGE_TTL_MS,
        nonce: crypto.randomBytes(8).toString("hex"),
      })
    ).toString("base64url");

    const signature = signValue(payload);

    res.json({
      prompt,
      challengeToken: `${payload}.${signature}`,
    });
  });

  // One-time first-run password claim route when HELM_ADMIN_PASSWORD env var is unset
  app.post("/api/helm/claim", (req, res) => {
    const clientIp = req.ip || "unknown";
    if (isRateLimited(clientIp)) {
      return res.status(429).json({ error: "Too many attempts. Please wait a few minutes." });
    }

    const envPassword = process.env.HELM_ADMIN_PASSWORD?.trim();
    if (envPassword || claimedPasswordHash) {
      return res.status(409).json({ error: "Admin password is already configured." });
    }

    const { password, challengeToken, challengeAnswer, sliderVerified } = req.body ?? {};
    if (typeof password !== "string" || password.trim().length < 8 || password.length > 128) {
      return res.status(400).json({ error: "Password must be between 8 and 128 characters." });
    }

    if (!verifyHumanChallenge(challengeToken, challengeAnswer, sliderVerified)) {
      return res.status(400).json({ error: "Human verification failed or expired. Please try a fresh challenge." });
    }

    claimedPasswordHash = hashPassword(password.trim());
    const token = issueSessionToken();
    return res.json({ success: true, token });
  });

  app.post("/api/helm/verify", (req, res) => {
    const clientIp = req.ip || "unknown";
    if (isRateLimited(clientIp)) {
      return res.status(429).json({ error: "Too many authentication attempts. Please try again shortly." });
    }

    const { password, challengeToken, challengeAnswer, sliderVerified } = req.body ?? {};

    if (!verifyHumanChallenge(challengeToken, challengeAnswer, sliderVerified)) {
      return res.status(400).json({ error: "Human verification check failed or expired. Refresh the challenge and try again." });
    }

    if (typeof password !== "string" || password.length === 0 || password.length > 128) {
      return res.status(401).json({ error: "Invalid credentials." });
    }

    const envPassword = process.env.HELM_ADMIN_PASSWORD?.trim();
    let passwordMatches = false;

    if (envPassword) {
      passwordMatches = timingSafeStringEqual(password.trim(), envPassword);
    } else if (claimedPasswordHash) {
      passwordMatches = verifyClaimedPassword(password.trim(), claimedPasswordHash);
    } else {
      return res.status(409).json({ error: "No admin password has been configured yet." });
    }

    if (!passwordMatches) {
      return res.status(401).json({ error: "Incorrect password. Access denied." });
    }

    const token = issueSessionToken();
    return res.json({ success: true, token });
  });

  app.get("/api/helm/session", (req, res) => {
    if (!isValidSession(req.headers.authorization)) {
      return res.status(401).json({ authenticated: false });
    }
    return res.json({ authenticated: true });
  });

  app.post("/api/helm/logout", (req, res) => {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      activeSessions.delete(authHeader.slice(7).trim());
    }
    return res.json({ success: true });
  });

  // Minimal health check (no sensitive config exposed)
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  // Vite middleware in development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
