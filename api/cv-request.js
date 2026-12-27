// Server-side handler for CV download (by contact number) and CV request (by email).
// Keeps WEB3FORMS_ACCESS_KEY and CV_DRIVE_URL off the client JavaScript bundle.
const contactRateStore = new Map();
const emailRateStore = new Map();

const MAX_PER_WINDOW = 5;
const WINDOW_MS = 60 * 60 * 1000; // 1 hour
const CONTACT_COOLDOWN_MS = 60 * 1000; // 60 seconds
const EMAIL_COOLDOWN_MS = 5 * 60 * 1000; // 5 minutes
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

const normalizePhone = (value) =>
  typeof value === "string" ? value.replace(/[\s\-().]/g, "").trim() : "";

const checkRateLimit = (store, ip, cooldownMs) => {
  const now = Date.now();
  const timestamps = (store.get(ip) || []).filter((ts) => now - ts < WINDOW_MS);

  if (timestamps.length > 0) {
    const last = Math.max(...timestamps);
    const cooldownLeft = cooldownMs - (now - last);
    if (cooldownLeft > 0) {
      return { allowed: false, retryAfterSec: Math.ceil(cooldownLeft / 1000) };
    }
  }

  if (timestamps.length >= MAX_PER_WINDOW) {
    const oldest = Math.min(...timestamps);
    return { allowed: false, retryAfterSec: Math.ceil((WINDOW_MS - (now - oldest)) / 1000) };
  }

  timestamps.push(now);
  store.set(ip, timestamps);
  return { allowed: true, retryAfterSec: 0 };
};

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ success: false, message: "Method not allowed." });
  }

  const accessKey = process.env.WEB3FORMS_ACCESS_KEY;
  const cvDriveUrl = process.env.CV_DRIVE_URL;
  if (!accessKey) {
    return res.status(503).json({
      success: false,
      message: "CV request service is not configured on the server.",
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

  const ip = getClientIp(req);
  const mode = body.type === "email" ? "email" : "contact";

  let payload;
  if (mode === "contact") {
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

    const limit = checkRateLimit(contactRateStore, ip, CONTACT_COOLDOWN_MS);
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

    payload = {
      access_key: accessKey,
      name: "CV Download Request",
      phone: cleanPhone,
      message: `A visitor requested to download your CV. Contact number: ${cleanPhone}`,
      subject: `CV Download Request (${cleanPhone})`,
      from_name: "Subham Banerjee Portfolio",
    };
  } else {
    const cleanEmail = stripControlChars(body.email).toLowerCase();
    const cleanNote = stripControlChars(body.note).slice(0, 300);

    if (!EMAIL_REGEX.test(cleanEmail) || cleanEmail.length > 254) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    const limit = checkRateLimit(emailRateStore, ip, EMAIL_COOLDOWN_MS);
    if (!limit.allowed) {
      res.setHeader("Retry-After", String(limit.retryAfterSec));
      return res.status(429).json({
        success: false,
        retryAfterSec: limit.retryAfterSec,
        message:
          limit.retryAfterSec >= 60
            ? `Rate limit reached. Please wait about ${Math.ceil(limit.retryAfterSec / 60)} minute(s).`
            : `Please wait ${limit.retryAfterSec}s before sending another request.`,
      });
    }

    const replySubject = "Subham Banerjee — Resume / CV";
    const greeting = cleanNote ? `Hello (${cleanNote}),` : "Hello,";
    const replyBody = [
      greeting,
      "",
      "Thank you for your interest in my profile! As requested via my portfolio, please find my resume below:",
      "",
      cvDriveUrl ? `Resume / CV: ${cvDriveUrl}` : "Resume / CV: [Attach your resume PDF]",
      "",
      "Quick Links:",
      "- GitHub: https://github.com/tfxpanda0p",
      "- LinkedIn: https://www.linkedin.com/in/subham-banerjee0p/",
      "",
      "Feel free to reach out if you'd like to discuss any backend or full-stack opportunities.",
      "",
      "Best regards,",
      "Subham Banerjee",
      "subham12work@gmail.com",
    ].join("\n");

    const oneTapGmailUrl =
      `https://mail.google.com/mail/?view=cm&fs=1` +
      `&to=${encodeURIComponent(cleanEmail)}` +
      `&su=${encodeURIComponent(replySubject)}` +
      `&body=${encodeURIComponent(replyBody)}`;

    const formattedMessage = [
      "A visitor requested your CV via email.",
      `Requester Email: ${cleanEmail}`,
      cleanNote ? `Name / Company: ${cleanNote}` : null,
      "",
      "--- 1-TAP SEND RESUME (Opens Gmail pre-filled) ---",
      oneTapGmailUrl,
      "",
      "--- READY-TO-SEND EMAIL FORMAT ---",
      `To: ${cleanEmail}`,
      `Subject: ${replySubject}`,
      "",
      replyBody,
    ]
      .filter((line) => line !== null)
      .join("\n");

    payload = {
      access_key: accessKey,
      name: "CV Request (Email Verification)",
      email: cleanEmail,
      replyto: cleanEmail,
      message: formattedMessage,
      subject: `CV Request via Email (${cleanEmail})`,
      from_name: "Subham Banerjee Portfolio",
    };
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
      body: JSON.stringify(payload),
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
      return res.status(200).json(
        mode === "contact" ? { success: true, cvUrl: cvDriveUrl } : { success: true }
      );
    }
    return res.status(502).json({
      success: false,
      message: data.message || `Could not process your request (HTTP ${response.status}).`,
    });
  } catch (err) {
    if (err.name === "AbortError") {
      return res.status(504).json({ success: false, message: "Request timed out." });
    }
    return res.status(502).json({
      success: false,
      message: "Could not reach email service. Please try again in a moment.",
    });
  } finally {
    clearTimeout(timeoutId);
  }
}
