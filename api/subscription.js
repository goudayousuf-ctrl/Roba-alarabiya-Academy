/**
 * Vercel Serverless Function: /api/subscription
 * Handles monthly subscription checkout (Stripe Checkout when configured + manual/local activation codes),
 * license token signing & verification (HMAC-SHA256, zero-DB friendly on Vercel).
 */
const crypto = require('crypto');

const DAILY_FREE_LIMIT = Math.max(1, parseInt(process.env.DAILY_FREE_LIMIT || '3', 10) || 3);

const PLANS = {
  learner: {
    id: 'learner',
    nameAr: 'باقة المتعلّم بلس',
    nameEn: 'Learner Plus',
    priceMonthlyUsd: 9,
    priceYearlyUsd: 79,
    featuresAr: [
      'توليد غير محدود للدروس والبطاقات والتمارين بالذكاء الاصطناعي',
      'فتح غير محدود لتمارين المهارات الأربع وتحليل النطق والكتابة',
      'دخول كامل لصالة الألعاب الـ 10 بوضعي الصغار والكبار',
      'حفظ وتصدير الدروس بصيغة Word وHTML بلا قيود'
    ],
    featuresEn: [
      'Unlimited AI-generated lessons, flashcards & exercises',
      'Unlimited 4-skills practice, speaking & writing feedback',
      'Full 10-game arcade access in both Kids & Adults modes',
      'Unlimited Word & printable HTML lesson exports'
    ]
  },
  teacher: {
    id: 'teacher',
    nameAr: 'باقة المعلّم والأكاديميات برو',
    nameEn: 'Teacher & Academy Pro',
    priceMonthlyUsd: 19,
    priceYearlyUsd: 169,
    featuresAr: [
      'كل مزايا باقة المتعلّم بلس بلا حدود',
      'توليد غير محدود لمصمّم الدرس المتكامل (21 سؤالًا + خطة CEFR)',
      'ربط فوري لكل الدروس بألعاب الصغار والكبار للحصص الحية',
      'أولوية السرعة والدعم التربوي عبر مداد العربية'
    ],
    featuresEn: [
      'Everything in Learner Plus without daily caps',
      'Unlimited Integrated Lesson Studio (21 questions + CEFR plan)',
      'One-click Kids & Adults game sync for live tutoring sessions',
      'Priority AI generation speed & dedicated support'
    ]
  }
};

function cleanEnv(val) {
  return String(val || '').trim().replace(/^["']|["']$/g, '');
}

function getSecret() {
  return cleanEnv(process.env.SUBSCRIPTION_SECRET || process.env.GEMINI_API_KEY || 'roba-alarabiya-local-fallback-secret');
}

function setCors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-roba-license');
  res.setHeader('Cache-Control', 'no-store');
}

function b64uEncode(obj) {
  return Buffer.from(JSON.stringify(obj), 'utf8').toString('base64url');
}

function b64uDecode(str) {
  try {
    return JSON.parse(Buffer.from(String(str || ''), 'base64url').toString('utf8'));
  } catch {
    return null;
  }
}

function signToken(payload) {
  const body = b64uEncode(payload);
  const sig = crypto.createHmac('sha256', getSecret()).update(body).digest('base64url');
  return `${body}.${sig}`;
}

function verifyToken(token) {
  const raw = String(token || '').trim();
  const dot = raw.indexOf('.');
  if (dot <= 0) return null;
  const body = raw.slice(0, dot);
  const sig = raw.slice(dot + 1);
  const expected = crypto.createHmac('sha256', getSecret()).update(body).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  const data = b64uDecode(body);
  if (!data || !data.exp || Date.now() > Number(data.exp)) return null;
  return data;
}

function parseCookies(req) {
  const out = {};
  const hdr = String((req.headers && req.headers.cookie) || '');
  hdr.split(';').forEach((part) => {
    const idx = part.indexOf('=');
    if (idx > 0) {
      const k = part.slice(0, idx).trim();
      const v = part.slice(idx + 1).trim();
      try { out[k] = decodeURIComponent(v); } catch { out[k] = v; }
    }
  });
  return out;
}

function getLicenseFromReq(req) {
  const headerTok = req.headers && (req.headers['x-roba-license'] || req.headers['X-Roba-License']);
  const cookies = parseCookies(req);
  const tok = cleanEnv(headerTok || cookies.roba_license || '');
  return verifyToken(tok);
}

function makeLicenseCookie(token, maxAgeSec) {
  return `roba_license=${encodeURIComponent(token)}; Path=/; Max-Age=${maxAgeSec}; SameSite=Lax`;
}

async function parseBodyAsync(req) {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) return req.body;
  if (typeof req.body === 'string' && req.body.trim()) {
    try { return JSON.parse(req.body); } catch { return {}; }
  }
  try {
    const chunks = [];
    for await (const c of req) chunks.push(c);
    const raw = Buffer.concat(chunks).toString('utf8').trim();
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function getBaseUrl(req) {
  const proto = (req.headers && (req.headers['x-forwarded-proto'] || 'https')) || 'https';
  const host = (req.headers && (req.headers['x-forwarded-host'] || req.headers.host)) || 'roba-alarabiya-academy.vercel.app';
  return `${proto}://${host}`;
}

function verifyActivationCode(rawCode) {
  const code = String(rawCode || '').trim().toUpperCase();
  if (!code) return null;

  // 1) Configured env activation codes: e.g. ROBA_PRO_CODES="ROBA-TEACHER-2026,MIDAD-VIP-30"
  const envList = cleanEnv(process.env.ROBA_PRO_CODES || '')
    .split(/[\s,;]+/)
    .map((x) => x.trim().toUpperCase())
    .filter(Boolean);
  if (envList.includes(code)) {
    const plan = code.includes('TEACHER') || code.includes('ACADEMY') ? 'teacher' : 'learner';
    return { plan, days: 30, source: 'env_code' };
  }

  // 2) Signed invite codes: ROBA1.<payloadB64u>.<sig8>
  if (code.startsWith('ROBA1-')) {
    const parts = code.split('-');
    if (parts.length === 3) {
      const payloadRaw = parts[1];
      const sigRaw = parts[2];
      const expected = crypto.createHmac('sha256', getSecret()).update(payloadRaw).digest('hex').slice(0, 8).toUpperCase();
      if (sigRaw === expected) {
        const meta = b64uDecode(payloadRaw.toLowerCase());
        const plan = meta && meta.p === 't' ? 'teacher' : 'learner';
        const days = meta && Number(meta.d) > 0 ? Number(meta.d) : 30;
        return { plan, days, source: 'signed_code' };
      }
    }
  }
  return null;
}

async function stripeRequest(path, paramsObj, method = 'POST') {
  const key = cleanEnv(process.env.STRIPE_SECRET_KEY);
  const url = `https://api.stripe.com${path}`;
  const opts = {
    method,
    headers: {
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/x-www-form-urlencoded'
    }
  };
  if (method === 'POST' && paramsObj) {
    opts.body = new URLSearchParams(paramsObj).toString();
  }
  const resp = await fetch(url, opts);
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    throw new Error((data.error && data.error.message) || `Stripe HTTP ${resp.status}`);
  }
  return data;
}

async function handler(req, res) {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();

  const stripeKey = cleanEnv(process.env.STRIPE_SECRET_KEY);
  const stripePrices = {
    learner_monthly: cleanEnv(process.env.STRIPE_PRICE_LEARNER || process.env.STRIPE_PRICE_ID_LEARNER),
    learner_yearly: cleanEnv(process.env.STRIPE_PRICE_LEARNER_YEARLY),
    teacher_monthly: cleanEnv(process.env.STRIPE_PRICE_TEACHER || process.env.STRIPE_PRICE_ID_TEACHER),
    teacher_yearly: cleanEnv(process.env.STRIPE_PRICE_TEACHER_YEARLY)
  };
  const stripeEnabled = Boolean(stripeKey && (stripePrices.learner_monthly || stripePrices.teacher_monthly));

  const lic = getLicenseFromReq(req);

  if (req.method === 'GET') {
    return res.status(200).json({
      ok: true,
      dailyLimit: DAILY_FREE_LIMIT,
      plans: Object.values(PLANS),
      stripeEnabled,
      paymentChannels: {
        stripe: stripeEnabled,
        whatsapp: cleanEnv(process.env.ROBA_WHATSAPP || '201140614340'),
        instapay: cleanEnv(process.env.ROBA_INSTAPAY_HANDLE || '+20 11 40614340'),
        paymentLinkLearner: cleanEnv(process.env.STRIPE_PAYMENT_LINK_LEARNER || ''),
        paymentLinkTeacher: cleanEnv(process.env.STRIPE_PAYMENT_LINK_TEACHER || '')
      },
      subscription: lic
        ? { active: true, plan: lic.plan, email: lic.email || '', expiresAt: lic.exp, via: lic.via || 'license' }
        : { active: false }
    });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'method_not_allowed' });
  }

  const body = await parseBodyAsync(req);
  const action = String(body.action || '').trim();

  if (action === 'create_checkout') {
    const planId = body.plan === 'teacher' ? 'teacher' : 'learner';
    const interval = body.interval === 'yearly' ? 'yearly' : 'monthly';
    const email = String(body.email || '').trim().slice(0, 120);
    const priceKey = `${planId}_${interval}`;
    const priceId = stripePrices[priceKey] || stripePrices[`${planId}_monthly`];
    const baseUrl = getBaseUrl(req);

    if (stripeKey && priceId) {
      try {
        const params = {
          mode: 'subscription',
          'line_items[0][price]': priceId,
          'line_items[0][quantity]': '1',
          success_url: `${baseUrl}/?checkout=success&session_id={CHECKOUT_SESSION_ID}#pricing`,
          cancel_url: `${baseUrl}/?checkout=cancel#pricing`,
          'metadata[plan]': planId,
          'metadata[interval]': interval
        };
        if (email && email.includes('@')) params.customer_email = email;
        const session = await stripeRequest('/v1/checkout/sessions', params, 'POST');
        return res.status(200).json({
          ok: true,
          checkoutMode: 'stripe',
          checkoutUrl: session.url,
          sessionId: session.id
        });
      } catch (err) {
        return res.status(502).json({ error: 'stripe_checkout_failed', message: err.message });
      }
    }

    // Fallback: configured Payment Link or Instant Local/WhatsApp Activation Flow
    const directLink = planId === 'teacher'
      ? cleanEnv(process.env.STRIPE_PAYMENT_LINK_TEACHER)
      : cleanEnv(process.env.STRIPE_PAYMENT_LINK_LEARNER);
    const plan = PLANS[planId];
    const amount = interval === 'yearly' ? plan.priceYearlyUsd : plan.priceMonthlyUsd;

    return res.status(200).json({
      ok: true,
      checkoutMode: directLink ? 'payment_link' : 'local_whatsapp',
      checkoutUrl: directLink || null,
      plan: planId,
      interval,
      amountUsd: amount,
      whatsapp: cleanEnv(process.env.ROBA_WHATSAPP || '201140614340'),
      instapay: cleanEnv(process.env.ROBA_INSTAPAY_HANDLE || '+20 11 40614340')
    });
  }

  if (action === 'verify_session') {
    const sessionId = String(body.sessionId || '').trim();
    if (!stripeKey || !sessionId) {
      return res.status(400).json({ error: 'invalid_session' });
    }
    try {
      const session = await stripeRequest(`/v1/checkout/sessions/${encodeURIComponent(sessionId)}`, null, 'GET');
      if (session.payment_status !== 'paid' && session.status !== 'complete') {
        return res.status(402).json({ error: 'payment_incomplete', status: session.payment_status });
      }
      const plan = (session.metadata && session.metadata.plan === 'teacher') ? 'teacher' : 'learner';
      const interval = (session.metadata && session.metadata.interval === 'yearly') ? 'yearly' : 'monthly';
      const days = interval === 'yearly' ? 366 : 32;
      const exp = Date.now() + days * 86400 * 1000;
      const token = signToken({
        plan,
        email: (session.customer_details && session.customer_details.email) || session.customer_email || '',
        exp,
        issuedAt: Date.now(),
        via: 'stripe'
      });
      res.setHeader('Set-Cookie', makeLicenseCookie(token, days * 86400));
      return res.status(200).json({ ok: true, active: true, plan, token, expiresAt: exp });
    } catch (err) {
      return res.status(502).json({ error: 'stripe_verify_failed', message: err.message });
    }
  }

  if (action === 'redeem_code') {
    const code = String(body.code || '').trim();
    const email = String(body.email || '').trim().slice(0, 120);
    const verified = verifyActivationCode(code);
    if (!verified) {
      return res.status(400).json({
        error: 'invalid_activation_code',
        message: 'كود التفعيل غير صحيح أو منتهي الصلاحية.'
      });
    }
    const exp = Date.now() + verified.days * 86400 * 1000;
    const token = signToken({
      plan: verified.plan,
      email,
      exp,
      issuedAt: Date.now(),
      via: verified.source
    });
    res.setHeader('Set-Cookie', makeLicenseCookie(token, verified.days * 86400));
    return res.status(200).json({
      ok: true,
      active: true,
      plan: verified.plan,
      token,
      expiresAt: exp
    });
  }

  if (action === 'cancel_local') {
    res.setHeader('Set-Cookie', 'roba_license=; Path=/; Max-Age=0; SameSite=Lax');
    return res.status(200).json({ ok: true, active: false });
  }

  return res.status(400).json({ error: 'unsupported_action' });
}

module.exports = handler;
module.exports.verifyLicenseToken = verifyToken;
module.exports.getLicenseFromReq = getLicenseFromReq;
module.exports.parseCookies = parseCookies;
module.exports.getSecret = getSecret;
module.exports.DAILY_FREE_LIMIT = DAILY_FREE_LIMIT;
