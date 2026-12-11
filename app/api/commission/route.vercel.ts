/**
 * INTERIM Vercel backend for the commission form (same contract as worker/README.md).
 * Only compiled on Vercel: next.config.ts adds the `vercel.ts` page extension when process.env.VERCEL is set,
 * so the Cloudflare static export never sees this file.
 *
 * No database here: the notification email is the record. Small reference files posted with the form are attached
 * to it. Larger ones go straight from the browser to Workdesk (uploads/route.vercel.ts) and arrive here as `upload`
 * ids only; then Workdesk holds the files and the email lists their names.
 * Env (Vercel → Project → Settings → Environment Variables):
 *   RESEND_API_KEY   required: without it the endpoint answers 503 and the form shows the email fallback
 *   NOTIFY_TO        default son@1202design.com
 *   RESEND_FROM      default "1202 Studio Forms <onboarding@resend.dev>" (works before a domain is verified;
 *                    Resend then only delivers to the Resend account's own address, so sign up with NOTIFY_TO)
 *   TURNSTILE_SECRET optional, same as the Worker
 *   AGENT_WEBHOOK_URL optional JSON webhook for the agent pipeline
 *   WORKDESK_INTAKE_URL + WORKDESK_INTAKE_SECRET  forward each order to Workdesk (shared/workdesk.ts);
 *                    failures are logged only, the email above stays the record
 *   CLIENT_CONFIRM   set to 0 to stop the "got your request" email to the client (sent only when RESEND_FROM is set,
 *                    because the onboarding@resend.dev sender can't reach outside addresses)
 */
import {
  validate,
  checkFiles,
  checkUploads,
  json,
  MAX_FILES,
  safeName,
  newRequestId,
  emailSubject,
  emailText,
  verifyTurnstile,
  clientEmail,
  estimateOf,
  UPLOAD_LOST,
} from '@/shared/commission';
import { turnstileOn } from '@/lib/turnstile-hosts';
import site from '@/content/site.json';
import { sendToWorkdesk } from '@/shared/workdesk';
import { getContent, liveCatalog } from '@/lib/live';
import { bundledPricing, pricingFor } from '@/shared/pricing';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 30;

// Vercel Functions reject request bodies over 4.5 MB, so cap uploads a little below that.
const VERCEL_MAX_UPLOAD = 4 * 1000 * 1000;

export async function POST(req: Request): Promise<Response> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return json({ ok: false, error: 'The form is offline right now. Please email me instead.' }, 503);

  const len = Number(req.headers.get('content-length') ?? '0');
  if (len > VERCEL_MAX_UPLOAD + 200_000) {
    return json({ ok: false, error: 'Files are too large to upload right now (max 4 MB in total). Email them instead.' }, 413);
  }

  let fd: FormData;
  try {
    fd = await req.formData();
  } catch {
    return json({ ok: false, error: 'Could not read the form' }, 400);
  }

  if (String(fd.get('website') ?? '').trim()) return json({ ok: true, id: 'ok' }); // honeypot

  // Same live price list the page showed (lib/live.ts), so the emails match the estimate the client saw.
  const cat = await liveCatalog();
  const p = cat ? pricingFor(cat) : bundledPricing;
  const v = validate(fd, p);
  if (!v.ok) return json({ ok: false, errors: v.errors }, 422);
  const f = checkFiles(fd, VERCEL_MAX_UPLOAD);
  if (f.error) return json({ ok: false, errors: { refs: f.error } }, 422);
  const up = checkUploads(fd);
  if (up.error) return json({ ok: false, errors: { refs: up.error } }, 422);
  if (f.files.length + up.uploads.length > MAX_FILES) return json({ ok: false, errors: { refs: `Up to ${MAX_FILES} files.` } }, 422);
  const wdUrl = process.env.WORKDESK_INTAKE_URL;
  const wdSecret = process.env.WORKDESK_INTAKE_SECRET;
  const wdOn = !!(wdUrl && wdSecret);
  if (up.uploads.length && !wdOn) return json({ ok: false, error: 'File uploads are unavailable right now. Send the brief without files, then email them to me.' }, 503);

  const ip = (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || null;
  // Verify only on the hosts where the page shows the widget (lib/turnstile-hosts.ts); previews send no token.
  const host = req.headers.get('x-forwarded-host') ?? req.headers.get('host') ?? new URL(req.url).host;
  const secret = turnstileOn(host) ? process.env.TURNSTILE_SECRET : undefined;
  if (!(await verifyTurnstile(secret, String(fd.get('cf-turnstile-response') ?? ''), ip))) {
    return json({ ok: false, error: 'Spam check failed. Please reload and try again.' }, 403);
  }

  const id = newRequestId();
  const c = v.data;
  const uploadIds = up.uploads.map((u) => u.id);

  // Uploaded files live only in Workdesk, so with uploads Workdesk goes first: if it can't attach them, the client must
  // add them again (422), and if Workdesk is down the email below says so.
  let wd: Awaited<ReturnType<typeof sendToWorkdesk>> | null = null;
  if (uploadIds.length) {
    wd = await sendToWorkdesk({ url: wdUrl!, secret: wdSecret! }, id, c, f.files, ip, uploadIds);
    if (wd.status === 422) return json({ ok: false, errors: { refs: wd.errors?.refs ?? UPLOAD_LOST } }, 422);
    if (!wd.ok) console.error('workdesk intake failed', id, wd.status, wd.error);
  }
  const attachments = await Promise.all(
    f.files.map(async (file, i) => ({
      filename: `${i + 1}-${safeName(file.name)}`,
      content: Buffer.from(await file.arrayBuffer()).toString('base64'),
    })),
  );

  const resendUrl = process.env.RESEND_API_URL ?? 'https://api.resend.com/emails';
  const notifyTo = process.env.NOTIFY_TO ?? 'son@1202design.com';
  const res = await fetch(resendUrl, {
    method: 'POST',
    headers: { authorization: `Bearer ${apiKey}`, 'content-type': 'application/json' },
    body: JSON.stringify({
      from: process.env.RESEND_FROM ?? '1202 Studio Forms <onboarding@resend.dev>',
      to: [notifyTo],
      reply_to: c.email,
      subject: emailSubject(id, c, p),
      text: emailText(
        id,
        c,
        [
          ...attachments.map((a) => `${a.filename} (attached)`),
          ...up.uploads.map((u) => `${u.name} (in Workdesk)`),
          ...(wd && !wd.ok ? [`WORKDESK INTAKE FAILED (${wd.status}): the uploaded files wait in Workdesk for 24 h as ${uploadIds.join(', ')}`] : []),
        ],
        'Reference files:',
        p,
      ),
      attachments,
    }),
  }).catch((e: unknown) => {
    console.error('resend request failed', e);
    return null;
  });

  // Unlike the Worker, there is no database here, so a failed email means the request is lost: tell the user.
  if (!res || !res.ok) {
    console.error('resend error', res?.status, res && (await res.text().catch(() => '')));
    return json({ ok: false, error: 'Sending failed. Please email me instead.' }, 502);
  }

  // Internal order desk. Best effort: never blocks or fails the client's request.
  if (wdOn && !wd) {
    const r = await sendToWorkdesk({ url: wdUrl!, secret: wdSecret! }, id, c, f.files, ip);
    if (!r.ok) console.error('workdesk intake failed', id, r.status, r.error);
  }

  // Confirmation to the client. Best effort: the request is already recorded by the email above.
  if (process.env.RESEND_FROM && process.env.CLIENT_CONFIRM !== '0') {
    const { site: live } = await getContent();
    const m = clientEmail(id, c, { replyHours: 12, payment: live.payment, site: site.url }, p);
    const cr = await fetch(resendUrl, {
      method: 'POST',
      headers: { authorization: `Bearer ${apiKey}`, 'content-type': 'application/json' },
      body: JSON.stringify({ from: process.env.RESEND_FROM, to: [c.email], reply_to: notifyTo, subject: m.subject, text: m.text, html: m.html }),
    }).catch((e: unknown) => {
      console.error('client confirmation failed', e);
      return null;
    });
    if (cr && !cr.ok) console.error('client confirmation error', cr.status, await cr.text().catch(() => ''));
  }

  if (process.env.AGENT_WEBHOOK_URL) {
    await fetch(process.env.AGENT_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ id, ...c, files: [...attachments.map((a) => a.filename), ...up.uploads.map((u) => u.name)] }),
    }).catch((e: unknown) => console.error('agent webhook failed', e));
  }

  return json({ ok: true, id, estimate: estimateOf(c, p).total });
}

export function GET(): Response {
  return json({ ok: false, error: 'Method not allowed' }, 405);
}
