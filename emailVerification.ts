import { Router } from 'express';
import { promises as dns } from 'dns';
import crypto from 'crypto';

// ---------------------------------------------------------------------------
// E-mail validation + confirmation code sent through Resend.
//
// 1. Format check (strict regex).
// 2. Typo detection for common providers (gmial.com -> gmail.com).
// 3. Disposable/temporary domain block.
// 4. DNS check: the domain must have MX (or A) records, i.e. can receive mail.
// 5. A 6-digit code is sent via Resend (RESEND_API_KEY / EMAIL_FROM). If the
//    user cannot type the code back, the address is wrong or not theirs.
// ---------------------------------------------------------------------------

const EMAIL_REGEX =
  /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;

const COMMON_DOMAINS = [
  'gmail.com',
  'hotmail.com',
  'outlook.com',
  'live.com',
  'yahoo.com',
  'yahoo.com.br',
  'icloud.com',
  'uol.com.br',
  'bol.com.br',
  'terra.com.br',
  'ig.com.br',
  'globo.com',
  'globomail.com',
  'hotmail.com.br',
  'outlook.com.br',
  'msn.com',
  'protonmail.com',
  'proton.me',
];

const DISPOSABLE_DOMAINS = new Set([
  'mailinator.com',
  '10minutemail.com',
  'guerrillamail.com',
  'tempmail.com',
  'temp-mail.org',
  'yopmail.com',
  'trashmail.com',
  'sharklasers.com',
  'getnada.com',
  'dispostable.com',
  'maildrop.cc',
  'throwawaymail.com',
  'fakeinbox.com',
  'emailondeck.com',
]);

function levenshtein(a: string, b: string): number {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    }
  }
  return dp[a.length][b.length];
}

function suggestDomain(domain: string): string | null {
  if (COMMON_DOMAINS.includes(domain)) return null;
  let best: string | null = null;
  let bestDist = Infinity;
  for (const candidate of COMMON_DOMAINS) {
    const d = levenshtein(domain, candidate);
    if (d < bestDist) {
      bestDist = d;
      best = candidate;
    }
  }
  return bestDist > 0 && bestDist <= 2 ? best : null;
}

// Only definitive DNS answers count as "domain does not receive mail".
// Timeouts / resolver failures are treated as OK so real users are never
// blocked by a temporary network problem.
const DEFINITIVE_DNS_ERRORS = new Set(['ENOTFOUND', 'ENODATA', 'NXDOMAIN']);

async function domainAcceptsMail(domain: string): Promise<boolean> {
  if (COMMON_DOMAINS.includes(domain)) return true;
  try {
    const mx = await dns.resolveMx(domain);
    if (mx.length > 0) return true;
  } catch (err: any) {
    if (!DEFINITIVE_DNS_ERRORS.has(err?.code)) return true;
  }
  try {
    const a = await dns.resolve4(domain);
    return a.length > 0;
  } catch (err: any) {
    return !DEFINITIVE_DNS_ERRORS.has(err?.code);
  }
}

export interface EmailCheckResult {
  valid: boolean;
  email: string;
  reason?: 'format' | 'disposable' | 'domain' | 'typo';
  message?: string;
  suggestion?: string;
}

export async function checkEmail(raw: unknown, allowTypo = false): Promise<EmailCheckResult> {
  const email = String(raw ?? '').trim().toLowerCase();

  if (!email || email.length > 254 || !EMAIL_REGEX.test(email)) {
    return {
      valid: false,
      email,
      reason: 'format',
      message: 'Este e-mail não parece válido. Confira se digitou corretamente (ex: nome@gmail.com).',
    };
  }

  const domain = email.split('@')[1];

  if (DISPOSABLE_DOMAINS.has(domain)) {
    return {
      valid: false,
      email,
      reason: 'disposable',
      message: 'E-mails temporários não são aceitos. Use seu e-mail pessoal.',
    };
  }

  const suggested = suggestDomain(domain);
  if (suggested && !allowTypo) {
    const suggestion = `${email.split('@')[0]}@${suggested}`;
    return {
      valid: false,
      email,
      reason: 'typo',
      suggestion,
      message: `Você quis dizer ${suggestion}?`,
    };
  }

  if (!(await domainAcceptsMail(domain))) {
    return {
      valid: false,
      email,
      reason: 'domain',
      message: `O domínio "${domain}" não existe ou não recebe e-mails. Verifique o endereço digitado.`,
    };
  }

  return { valid: true, email };
}

// ---------------------------------------------------------------------------
// Confirmation codes (in memory; fine for a single server instance)
// ---------------------------------------------------------------------------

interface PendingCode {
  hash: string;
  expiresAt: number;
  attempts: number;
  lastSentAt: number;
}

const CODE_TTL_MS = 10 * 60 * 1000;
const RESEND_COOLDOWN_MS = 45 * 1000;
const MAX_ATTEMPTS = 5;
const pendingCodes = new Map<string, PendingCode>();

const hashCode = (email: string, code: string) =>
  crypto.createHash('sha256').update(`${email}:${code}`).digest('hex');

setInterval(() => {
  const now = Date.now();
  for (const [email, entry] of pendingCodes) {
    if (entry.expiresAt < now) pendingCodes.delete(email);
  }
}, 60 * 1000).unref();

async function sendWithResend(to: string, code: string): Promise<{ ok: boolean; error?: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!apiKey || !from) {
    return { ok: false, error: 'not_configured' };
  }

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:480px;margin:0 auto;padding:24px;background:#F8F5EE;border-radius:16px;color:#1F4D3A">
      <h2 style="margin:0 0 12px">Confirme seu e-mail 🌿</h2>
      <p>Use o código abaixo para confirmar seu cadastro no Planta SOS:</p>
      <p style="font-size:32px;font-weight:bold;letter-spacing:8px;text-align:center;margin:24px 0">${code}</p>
      <p style="font-size:12px;color:#555">O código expira em 10 minutos. Se você não pediu este cadastro, ignore este e-mail.</p>
    </div>`;

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from,
      to: [to],
      subject: `Seu código de confirmação: ${code}`,
      html,
      text: `Seu código de confirmação do Planta SOS é ${code}. Ele expira em 10 minutos.`,
    }),
  });

  if (!response.ok) {
    const body = await response.text().catch(() => '');
    console.error('[Resend] Falha ao enviar e-mail:', response.status, body);
    return { ok: false, error: body || `HTTP ${response.status}` };
  }
  return { ok: true };
}

export const emailRouter = Router();

emailRouter.get('/config', (_req, res) => {
  res.json({
    verificationEnabled: Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM),
  });
});

// Validate only (format, typo, disposable, DNS)
emailRouter.post('/validate', async (req, res) => {
  const result = await checkEmail(req.body?.email, Boolean(req.body?.ignoreSuggestion));
  res.json(result);
});

// Validate and send a 6-digit confirmation code through Resend
emailRouter.post('/send-code', async (req, res) => {
  const result = await checkEmail(req.body?.email, Boolean(req.body?.ignoreSuggestion));
  if (!result.valid) {
    return res.status(400).json({ success: false, ...result });
  }

  if (!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM) {
    // Without Resend configured we can only do the static/DNS checks.
    return res.json({ success: true, email: result.email, verificationRequired: false });
  }

  const existing = pendingCodes.get(result.email);
  const now = Date.now();
  if (existing && now - existing.lastSentAt < RESEND_COOLDOWN_MS) {
    const wait = Math.ceil((RESEND_COOLDOWN_MS - (now - existing.lastSentAt)) / 1000);
    return res.status(429).json({
      success: false,
      message: `Aguarde ${wait}s para pedir um novo código.`,
    });
  }

  const code = crypto.randomInt(0, 1_000_000).toString().padStart(6, '0');
  const sent = await sendWithResend(result.email, code);
  if (!sent.ok) {
    return res.status(502).json({
      success: false,
      message:
        'Não conseguimos enviar o código para este e-mail. Verifique se o endereço está correto e tente novamente.',
    });
  }

  pendingCodes.set(result.email, {
    hash: hashCode(result.email, code),
    expiresAt: now + CODE_TTL_MS,
    attempts: 0,
    lastSentAt: now,
  });

  res.json({ success: true, email: result.email, verificationRequired: true });
});

// Check the code typed by the user
emailRouter.post('/verify-code', (req, res) => {
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const code = String(req.body?.code ?? '').replace(/\D/g, '');
  const entry = pendingCodes.get(email);

  if (!entry || entry.expiresAt < Date.now()) {
    pendingCodes.delete(email);
    return res.status(400).json({
      verified: false,
      message: 'Código expirado ou inexistente. Peça um novo código.',
    });
  }

  entry.attempts += 1;
  if (entry.attempts > MAX_ATTEMPTS) {
    pendingCodes.delete(email);
    return res.status(429).json({
      verified: false,
      message: 'Muitas tentativas. Peça um novo código.',
    });
  }

  const expected = Buffer.from(entry.hash, 'hex');
  const given = Buffer.from(hashCode(email, code), 'hex');
  if (!crypto.timingSafeEqual(expected, given)) {
    return res.status(400).json({
      verified: false,
      message: `Código incorreto. Você tem ${MAX_ATTEMPTS - entry.attempts} tentativa(s).`,
    });
  }

  pendingCodes.delete(email);
  res.json({ verified: true, email });
});
