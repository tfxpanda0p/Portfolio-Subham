// Server-side hCaptcha verification using your own hCaptcha sitekey and secret.
// Required Vercel environment variables:
//   HCAPTCHA_SECRET  - your hCaptcha secret key (server-side only, never exposed to client)
//   SITE_KEY         - your hCaptcha sitekey

export const getClientIp = (req) => {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.length > 0) {
    return forwarded.split(",")[0].trim();
  }
  return req.socket?.remoteAddress || undefined;
};

export async function verifyHCaptchaToken(token, remoteIp) {
  const secret = process.env.HCAPTCHA_SECRET;
  const sitekey = process.env.SITE_KEY;

  if (!secret) {
    return {
      ok: false,
      status: 503,
      message: "Captcha secret (HCAPTCHA_SECRET) is not configured on the server.",
    };
  }

  if (!token || typeof token !== "string") {
    return {
      ok: false,
      status: 400,
      message: "Please complete the hCaptcha verification first.",
    };
  }

  const payload = {
    secret,
    response: token,
  };
  if (remoteIp && remoteIp !== "unknown") {
    payload.remoteip = remoteIp;
  }
  if (sitekey) {
    payload.sitekey = sitekey;
  }

  try {
    const res = await fetch("https://api.hcaptcha.com/siteverify", {
      method: "POST",
      body: new URLSearchParams(payload),
    });

    if (!res.ok) {
      return {
        ok: false,
        status: 502,
        message: "Unable to reach hCaptcha verification service. Please retry.",
      };
    }

    const data = await res.json().catch(() => ({}));
    if (data.success) {
      return { ok: true, status: 200 };
    }

    return {
      ok: false,
      status: 403,
      codes: data["error-codes"] || [],
      message: "hCaptcha verification failed or expired. Please try again.",
    };
  } catch {
    return {
      ok: false,
      status: 502,
      message: "Network error while verifying captcha. Please retry.",
    };
  }
}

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

  const result = await verifyHCaptchaToken(body?.token, getClientIp(req));
  if (!result.ok) {
    return res.status(result.status).json({
      success: false,
      message: result.message,
      ...(result.codes ? { codes: result.codes } : {}),
    });
  }

  return res.status(200).json({ success: true });
}
