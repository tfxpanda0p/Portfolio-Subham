import { verifyHCaptchaToken, getClientIp } from "./verify-captcha.js";

// Server-side helper for Download CV: validates the phone number & hCaptcha token,
// applies IP rate limiting, and returns CV_DRIVE_URL without exposing it in the client bundle.
// (Email delivery to Web3Forms happens directly from the browser to avoid Cloudflare 403 on datacenter IPs.)
const rateStore = new Map();

const MAX_PER_WINDOW = 5;
const WINDOW_MS = 60 * 60 * 1000; // 1 hour
const COOLDOWN_MS = 60 * 1000; // 60 seconds

const normalizePhone = (value) =>
  typeof value === "string" ? value.replace(/[\s\-().]/g, "").trim() : "";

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

  if (body.botcheck) {
    return res.status(200).json({ success: true });
  }

  const cvDriveUrl = process.env.CV_DRIVE_URL;
  if (!cvDriveUrl) {
    return res.status(503).json({
      success: false,
      message: "CV download link is not configured on the server.",
    });
  }

  const cleanPhone = normalizePhone(body.phone);
  if (!/^\+?\d{7,15}$/.test(cleanPhone)) {
    return res.status(400).json({
      success: false,
      message: "Please enter a valid contact number (7–15 digits, optional + country code).",
    });
  }

  const clientIp = getClientIp(req);
  const captchaCheck = await verifyHCaptchaToken(body.captchaToken, clientIp);
  if (!captchaCheck.ok) {
    return res.status(captchaCheck.status).json({
      success: false,
      message: captchaCheck.message,
    });
  }

  const limit = checkRateLimit(clientIp || "unknown");
  if (!limit.allowed) {
    res.setHeader("Retry-After", String(limit.retryAfterSec));
    return res.status(429).json({
      success: false,
      retryAfterSec: limit.retryAfterSec,
      message:
        limit.retryAfterSec >= 60
          ? `Rate limit reached. Please wait about ${Math.ceil(limit.retryAfterSec / 60)} minute(s).`
          : `Please wait ${limit.retryAfterSec}s before requesting again.`,
    });
  }

  return res.status(200).json({ success: true, cvUrl: cvDriveUrl });
}
