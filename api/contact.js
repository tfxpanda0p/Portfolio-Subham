// Simple in-memory IP rate limiter (best-effort on serverless single instances).
// For strict distributed rate limiting across cold starts, replace with Upstash Redis.
const rateStore = new Map();

const MAX_PER_WINDOW = 3;
const WINDOW_MS = 60 * 60 * 1000; // 1 hour
const COOLDOWN_MS = 60 * 1000; // 60 seconds
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const getClientIp = (req) => {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.length > 0) {
    return forwarded.split(",")[0].trim();
  }
  return req.socket?.remoteAddress || "unknown";
};

const stripControlChars = (value) =>
  typeof value === "string" ? value.replace(/[\u0000-\u001F\u007F]+/g, " ").trim() : "";

const checkRateLimit = (ip) => {
  const now = Date.now();
  const timestamps = (rateStore.get(ip) || []).filter((ts) => now - ts < WINDOW_MS);

  if (timestamps.length > 0) {
    const last = Math.max(...timestamps);
    const cooldownLeft = COOLDOWN_MS - (now - last);
    if (cooldownLeft > 0) {
      return { allowed: false, retryAfterSec: Math.ceil(cooldownLeft / 1000) };
    }
  }

  if (timestamps.length >= MAX_PER_WINDOW) {
    const oldest = Math.min(...timestamps);
    return { allowed: false, retryAfterSec: Math.ceil((WINDOW_MS - (now - oldest)) / 1000) };
  }

  timestamps.push(now);
  rateStore.set(ip, timestamps);
  return { allowed: true, retryAfterSec: 0 };
};

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ success: false, message: "Method not allowed." });
  }

  const accessKey = process.env.WEB3FORMS_ACCESS_KEY;
  if (!accessKey) {
    return res.status(503).json({
      success: false,
      message: "Contact service is not configured on the server.",
    });
  }

  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ success: false, message: "Invalid JSON payload." });
    }
  }

  if (!body || typeof body !== "object") {
    return res.status(400).json({ success: false, message: "Invalid request body." });
  }

  // Honeypot spam filter
  if (body.botcheck) {
    return res.status(200).json({ success: true });
  }

  const name = stripControlChars(body.name);
  const email = stripControlChars(body.email).toLowerCase();
  const message =
    typeof body.message === "string" ? body.message.replace(/\u0000/g, "").trim() : "";

  if (name.length < 2 || name.length > 100) {
    return res.status(400).json({ success: false, message: "Please enter a valid name (2–100 characters)." });
  }
  if (!EMAIL_REGEX.test(email) || email.length > 254) {
    return res.status(400).json({ success: false, message: "Please enter a valid email address." });
  }
  if (message.length < 10 || message.length > 2000) {
    return res.status(400).json({ success: false, message: "Message must be between 10 and 2000 characters." });
  }

  const ip = getClientIp(req);
  const limit = checkRateLimit(ip);
  if (!limit.allowed) {
    res.setHeader("Retry-After", String(limit.retryAfterSec));
    const mins = Math.ceil(limit.retryAfterSec / 60);
    return res.status(429).json({
      success: false,
      retryAfterSec: limit.retryAfterSec,
      message:
        limit.retryAfterSec >= 60
          ? `Rate limit reached. Please wait about ${mins} minute${mins === 1 ? "" : "s"}.`
          : `Please wait ${limit.retryAfterSec}s before sending another message.`,
    });
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000);

  const origin = req.headers.origin || (req.headers.host ? `https://${req.headers.host}` : undefined);

  try {
    const response = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "User-Agent": "SubhamPortfolio/1.0 (+https://portfolio-subham-delta.vercel.app)",
        ...(origin ? { Origin: origin, Referer: `${origin}/` } : {}),
      },
      signal: controller.signal,
      body: JSON.stringify({
        access_key: accessKey,
        name,
        email,
        replyto: email,
        message,
        subject: `Portfolio Message from ${name}`,
        from_name: "Subham Banerjee Portfolio",
      }),
    });

    const rawText = await response.text();
    let data = {};
    try {
      data = JSON.parse(rawText);
    } catch {
      return res.status(502).json({
        success: false,
        message: `Email provider returned an unexpected response (HTTP ${response.status}). Check your Web3Forms dashboard settings.`,
      });
    }

    if (response.ok && data.success) {
      return res.status(200).json({ success: true });
    }
    return res.status(502).json({
      success: false,
      message: data.message || `Failed to deliver message (HTTP ${response.status}).`,
    });
  } catch (err) {
    if (err.name === "AbortError") {
      return res.status(504).json({ success: false, message: "Email service timed out." });
    }
    return res.status(502).json({
      success: false,
      message: "Could not reach email service. Please try again in a moment.",
    });
  } finally {
    clearTimeout(timeoutId);
  }
}
