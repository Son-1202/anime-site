'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { gsap } from '@/lib/motion/gsap';
import { shake } from '@/lib/motion/fx';
import { prefersReduced } from '@/lib/motion/reduced';
import { loadSakugaNear } from '@/lib/sakuga';
import { useContent, usePricing } from '@/components/ContentProvider';
import Picture from '@/components/Picture';
import { useUI } from '@/components/ui/UIProvider';
import { submitCommission, directUploads, requestUploads, putFile, type SubmitResult } from '@/lib/commission';
import { useTurnstile } from '@/lib/turnstile';
import { usd, MAX_QTY } from '@/shared/pricing';

// Limits mirror worker/src/lib.ts (the server re-validates everything).
const MAX_FILES = 5;
const MAX_BYTES = 10 * 1024 * 1024;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type Field = 'service' | 'speed' | 'budget' | 'deadline' | 'brief' | 'name' | 'email' | 'contact' | 'refs';
type Errors = Partial<Record<Field, string>>;
type Status = { kind: 'idle' | 'sending' | 'success' | 'error'; text: string };

const isRef = (f: File) => f.type.startsWith('image/') || f.type === 'application/pdf' || /\.pdf$/i.test(f.name);

/** EP.04 commission form (night, iris). Contract: worker/README.md (POST multipart to /api/commission). */
export default function Commission() {
  const { services, site } = useContent();
  const { ADDONS, MIN_ORDER, estimate } = usePricing();
  const F = site.form;
  const ui = useUI();
  const root = useRef<HTMLElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const sendBtn = useRef<SakugaButtonElement>(null);
  const progress = useRef<SakugaProgressElement>(null);
  const chargeBar = useRef<HTMLElement>(null);
  const glow = useRef<HTMLSpanElement>(null);
  const pwrTxt = useRef<HTMLSpanElement>(null);
  const dropRef = useRef<HTMLDivElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const turnstileSlot = useRef<HTMLDivElement>(null);

  const [picked, setPicked] = useState<string[]>([]);
  const [speed, setSpeed] = useState<'standard' | 'rush'>('standard');
  const [budget, setBudget] = useState('');
  const [deadline, setDeadline] = useState('');
  const [flexible, setFlexible] = useState(false);
  const [brief, setBrief] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [contact, setContact] = useState('');
  const [website, setWebsite] = useState('');
  const [qty, setQty] = useState<Record<string, number>>({});
  const [addons, setAddons] = useState<string[]>([]);
  const [roomSize, setRoomSize] = useState('');
  const [roomKeep, setRoomKeep] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [showProgress, setShowProgress] = useState(false);
  const [over, setOver] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>({ kind: 'idle', text: '' });

  const turnstile = useTurnstile(root, turnstileSlot);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => loadSakugaNear(root.current, ['button', 'progress']), []);

  // "Commission this →" in a panel preselects the service here.
  useEffect(() => {
    ui.registerPicker((id) => setPicked((p) => (p.includes(id) ? p : [...p, id])));
    return () => ui.registerPicker(null);
  }, [ui]);

  /* ---------- summary + power level ---------- */
  const lvl = Math.min(20, picked.length * 3 + (budget ? 4 : 0) + Math.min(8, Math.floor(brief.length / 25)) + Math.min(3, files.length));
  const pwr = String(lvl * 450);
  useEffect(() => {
    const el = pwrTxt.current;
    if (!el || el.textContent === pwr) return;
    if (prefersReduced()) el.textContent = pwr;
    else gsap.to(el, { duration: 0.5, scrambleText: { text: pwr, chars: '0123456789', speed: 0.6 }, overwrite: true });
  }, [pwr]);

  const chosen = services.items.filter((s) => picked.includes(s.id));
  const perUnit = chosen.filter((s) => s.unit);
  const offered = ADDONS.filter((a) => picked.includes(a.service));
  const est = estimate(picked, speed, qty, addons);
  const room = picked.includes('room');

  /* ---------- brief charge bar (scaleX, MOTION.md §2 #16) ---------- */
  const charge = Math.min(1, brief.length / 240);
  useEffect(() => {
    gsap.to(chargeBar.current, { scaleX: charge, duration: prefersReduced() ? 0 : 0.25, ease: 'power2.out', overwrite: true });
  }, [charge]);
  const onBrief = (v: string) => {
    setBrief(v);
    if (errors.brief && v.trim().length >= 10) setErrors((e) => ({ ...e, brief: undefined }));
    if (!prefersReduced() && v.length > 0 && v.length % 18 === 0) gsap.fromTo(glow.current, { opacity: 0 }, { opacity: 1, duration: 0.12, yoyo: true, repeat: 1 });
  };

  /* ---------- reference files ("forge") ---------- */
  const forge = (count: number) => {
    const p = progress.current;
    if (!count || !p) return;
    if (customElements.get('sakuga-progress')) {
      p.reset();
      let v = 0;
      const tick = () => {
        v = Math.min(1, v + 0.08 + Math.random() * 0.12);
        p.set(v);
        if (v < 1) timer.current = window.setTimeout(tick, 220);
      };
      timer.current = window.setTimeout(tick, 200);
    }
    shake(dropRef.current, 3);
  };

  const onFiles = (list: FileList | null) => {
    const all = list ? [...list] : [];
    let err = '';
    let ok = all.filter(isRef);
    if (ok.length < all.length) err = 'Only images or PDF files.';
    const big = ok.find((f) => f.size > MAX_BYTES);
    if (big) {
      err = `${big.name} is over 10 MB.`;
      ok = ok.filter((f) => f.size <= MAX_BYTES);
    }
    // Add to what is already picked (a file input replaces its list on every pick), skipping repeats.
    const key = (f: File) => `${f.name}:${f.size}:${f.lastModified}`;
    const have = new Set(files.map(key));
    ok = [...files, ...ok.filter((f) => !have.has(key(f)))];
    if (ok.length > MAX_FILES) {
      err = `Up to ${MAX_FILES} files: kept the first ${MAX_FILES}.`;
      ok = ok.slice(0, MAX_FILES);
    }
    setFiles(ok);
    if (fileInput.current) fileInput.current.value = ''; // so picking the same file again still fires
    setErrors((e) => ({ ...e, refs: err || undefined }));
    setShowProgress(ok.length > 0);
    clearTimeout(timer.current);
    requestAnimationFrame(() => forge(ok.length));
  };
  const removeFile = (i: number) => {
    const next = files.filter((_, j) => j !== i);
    setFiles(next);
    setShowProgress(next.length > 0);
    setErrors((e) => ({ ...e, refs: undefined }));
  };
  const clearFiles = () => {
    setFiles([]);
    setShowProgress(false);
    if (fileInput.current) fileInput.current.value = '';
  };

  /* ---------- validation + submit ---------- */
  const validate = (): Errors => {
    const e: Errors = {};
    if (!picked.length) e.service = 'Pick at least one service.';
    if (brief.trim().length < 10) e.brief = 'Tell me a bit more (10+ characters).';
    if (!name.trim()) e.name = 'Add your name.';
    if (!EMAIL_RE.test(email.trim())) e.email = 'Add a valid email.';
    if (!flexible && deadline && !/^\d{4}-\d{2}-\d{2}$/.test(deadline)) e.deadline = 'Use the date picker.';
    return e;
  };

  const focusFirstError = (e: Errors) => {
    const order: Field[] = ['service', 'speed', 'budget', 'deadline', 'brief', 'refs', 'name', 'email', 'contact'];
    const first = order.find((k) => e[k]);
    if (!first) return;
    const el =
      first === 'service' || first === 'speed' || first === 'budget'
        ? formRef.current?.querySelector<HTMLInputElement>(`input[name="${first}"]`)
        : formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`);
    el?.focus();
  };

  const reset = () => {
    setPicked([]);
    setSpeed('standard');
    setBudget('');
    setDeadline('');
    setFlexible(false);
    setQty({});
    setAddons([]);
    setRoomSize('');
    setRoomKeep('');
    setBrief('');
    setName('');
    setEmail('');
    setContact('');
    setWebsite('');
    clearFiles();
  };

  const busy = useRef(false);
  const submit = useCallback(async () => {
    if (busy.current) return;
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) {
      setStatus({ kind: 'error', text: 'Please fix the highlighted fields.' });
      shake(root.current?.querySelector('.submit-row') ?? null, 5);
      focusFirstError(e);
      return;
    }
    busy.current = true;
    const p = progress.current;
    const canProgress = files.length > 0 && !!p && !!customElements.get('sakuga-progress');

    // Vercel: upload each file straight to Workdesk first, then send the form with the upload ids only.
    let uploaded: { id: string; name: string }[] = [];
    if (files.length && directUploads()) {
      setStatus({ kind: 'sending', text: 'Uploading your references…' });
      if (canProgress) {
        setShowProgress(true);
        clearTimeout(timer.current);
        p!.reset();
      }
      const fail = (text: string, refs?: string) => {
        busy.current = false;
        if (refs) {
          setErrors({ refs });
          focusFirstError({ refs });
        }
        setStatus({ kind: 'error', text });
      };
      const links = await requestUploads(files);
      if (!links.ok) {
        if (links.errors?.refs) return fail('Please fix the highlighted fields.', links.errors.refs);
        return fail(links.status > 0 && links.error && links.error !== 'Request failed' ? links.error : F.errorText);
      }
      const total = files.reduce((n, f) => n + f.size, 0) || 1;
      const done = files.map(() => 0);
      const results = await Promise.all(
        files.map((f, i) =>
          putFile(links.uploads[i]!.url, f, (frac) => {
            done[i] = frac * f.size;
            if (canProgress) p!.set(done.reduce((a, b) => a + b, 0) / total);
          }),
        ),
      );
      const bad = results.findIndex((r) => !r.ok);
      if (bad >= 0) {
        const f = files[bad]!;
        return fail(`${f.name} didn't upload (${results[bad]!.error}). Try again, or send without it and email it to me.`, `${f.name} didn't upload.`);
      }
      uploaded = links.uploads.map((u, i) => ({ id: u.id, name: files[i]!.name }));
    }

    setStatus({ kind: 'sending', text: 'Sending… the Helper-bot is on it.' });

    const fd = new FormData();
    picked.forEach((s) => fd.append('service', s));
    fd.append('speed', speed);
    fd.append('budget', budget);
    fd.append('deadline', flexible ? '' : deadline);
    fd.append('brief', brief.trim());
    fd.append('name', name.trim());
    fd.append('email', email.trim());
    fd.append('contact', contact.trim());
    fd.append('website', website);
    est.lines.filter((l) => l.unit).forEach((l) => fd.append(`qty_${l.id}`, String(l.qty)));
    est.lines.filter((l) => l.addon).forEach((l) => fd.append('addon', l.id));
    if (room) {
      fd.append('room_size', roomSize.trim());
      fd.append('room_keep', roomKeep.trim());
    }
    if (uploaded.length) {
      uploaded.forEach((u) => {
        fd.append('upload', u.id);
        fd.append('upload_name', u.name);
      });
    } else files.forEach((f) => fd.append('refs', f, f.name));
    const token = turnstile.token();
    if (token !== null) fd.append('cf-turnstile-response', token);

    const hasProgress = canProgress && !uploaded.length;
    if (hasProgress) {
      setShowProgress(true);
      clearTimeout(timer.current);
      p!.reset();
    }
    const res: SubmitResult = await submitCommission(fd, (frac) => hasProgress && p!.set(frac));
    busy.current = false;
    turnstile.reset();

    if (res.ok) {
      sendBtn.current?.done?.();
      ui.cutIn(res.id);
      setStatus({
        kind: 'success',
        text: `${F.successTitle} ${F.successText} Reference: ${res.id}. Estimate: ${usd(est.total)}, final quote by email. A copy is on its way to ${email.trim()}.`,
      });
      setErrors({});
      reset();
    } else if (res.errors) {
      const fe = res.errors as Errors;
      setErrors(fe);
      setStatus({ kind: 'error', text: 'Please fix the highlighted fields.' });
      focusFirstError(fe);
    } else {
      // Show the server's own reason (too large, spam check, offline…); only unknown failures get the generic line.
      const known = res.status > 0 && !!res.error && res.error !== 'Request failed';
      setStatus({ kind: 'error', text: known ? res.error! : F.errorText });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [picked, speed, budget, deadline, flexible, brief, name, email, contact, website, files, turnstile, ui, est, room, roomSize, roomKeep]);

  const submitRef = useRef(submit);
  useEffect(() => {
    submitRef.current = submit;
  });
  useEffect(() => {
    const b = sendBtn.current;
    if (!b) return;
    const onClick = () => submitRef.current();
    b.addEventListener('click', onClick);
    return () => b.removeEventListener('click', onClick);
  }, []);

  /** Setter that also clears the field's error once the user edits it. */
  const clearing =
    <T,>(k: Field, set: (v: T) => void) =>
    (v: T) => {
      set(v);
      if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
    };

  const err = (k: Field) =>
    errors[k] ? { 'aria-invalid': true as const, 'aria-describedby': `err-${k}` } : { 'aria-invalid': false as const };
  const errMsg = (k: Field) => (
    <span className="err" id={`err-${k}`}>
      {errors[k] ?? ''}
    </span>
  );

  return (
    <section id="commission" className="band sec" data-scene="night" data-wipe="iris" aria-labelledby="formTitle" ref={root} style={{ '--prev-bg': 'var(--paper)' } as React.CSSProperties}>
      <div className="wipe" />
      <div className="vtext" aria-hidden="true">
        コミッション ／ スタート
      </div>
      <div className="wrap wipe-content">
        <div className="sec-head">
          <div>
            <p className="ep-card">
              EP.04{' '}
              <span className="jp" aria-hidden="true">
                コミッション
              </span>
            </p>
            <h2 className="h1" id="formTitle">
              <span data-split>{F.title}</span>
              <span className="dot" />
            </h2>
            <p className="lead">{F.lead}</p>
          </div>
        </div>
        <div className="form-grid">
          <form
            ref={formRef}
            noValidate
            action="/api/commission/"
            method="post"
            encType="multipart/form-data"
            aria-busy={status.kind === 'sending'}
            onSubmit={(e) => {
              e.preventDefault();
              submit();
            }}
          >
            <fieldset className="f-block svc-pick" aria-describedby={errors.service ? 'err-service' : undefined}>
              <legend className="f-label">What do you need?</legend>
              {services.items.map((s) => (
                <label key={s.id}>
                  <input
                    type="checkbox"
                    name="service"
                    value={s.id}
                    checked={picked.includes(s.id)}
                    aria-invalid={!!errors.service}
                    onChange={(e) => {
                      const on = e.target.checked;
                      setPicked((p) => (on ? [...p, s.id] : p.filter((x) => x !== s.id)));
                      if (on) setErrors((x) => ({ ...x, service: undefined }));
                    }}
                  />
                  <span>
                    {s.no} · {s.title}
                  </span>
                </label>
              ))}
              {errMsg('service')}
            </fieldset>

            {perUnit.length > 0 && (
              <div className="row2 f-block qty-row">
                {perUnit.map((s) => (
                  <label key={s.id}>
                    <span className="f-label">
                      {s.title}: how many {s.unit}s?
                    </span>
                    <input
                      className="field"
                      type="number"
                      inputMode="numeric"
                      min={1}
                      max={MAX_QTY}
                      name={`qty_${s.id}`}
                      value={qty[s.id] ?? 1}
                      onChange={(e) => setQty((q) => ({ ...q, [s.id]: Math.max(1, Math.min(MAX_QTY, Math.floor(Number(e.target.value)) || 1)) }))}
                    />
                  </label>
                ))}
              </div>
            )}

            {room && (
              <fieldset className="f-block room-details">
                <legend className="f-label">Your room</legend>
                <div className="row2">
                  <label>
                    <span className="f-sub">Size</span>
                    <input className="field" name="room_size" id="room_size" maxLength={80} placeholder="e.g. 3 × 4 m or 24 m²" value={roomSize} onChange={(e) => setRoomSize(e.target.value)} />
                  </label>
                  <label>
                    <span className="f-sub">What stays?</span>
                    <input className="field" name="room_keep" id="room_keep" maxLength={500} placeholder="e.g. single bed 100 cm on the left wall, desk" value={roomKeep} onChange={(e) => setRoomKeep(e.target.value)} />
                  </label>
                </div>
                <small className="f-hint">Furniture you keep stays in place and at its real size in the renders.</small>
              </fieldset>
            )}

            {offered.length > 0 && (
              <fieldset className="f-block addon-pick">
                <legend className="f-label">Add-ons</legend>
                {offered.map((a) => (
                  <label key={a.key} className="check">
                    <input
                      type="checkbox"
                      name="addon"
                      value={a.key}
                      checked={addons.includes(a.key)}
                      onChange={(e) => {
                        const on = e.target.checked;
                        setAddons((x) => (on ? [...x, a.key] : x.filter((k) => k !== a.key)));
                      }}
                    />
                    <span>
                      <b>{a.label}</b> +{usd(a.price)}: {a.line.charAt(0).toLowerCase() + a.line.slice(1)}
                    </span>
                  </label>
                ))}
              </fieldset>
            )}

            <div className="row2 f-block">
              <fieldset className="f-block" style={{ margin: 0 }}>
                <legend className="f-label">Delivery</legend>
                <div className="seg-radio">
                  {(
                    [
                      ['standard', 'Standard (24–72h)'],
                      ['rush', `Rush ${services.rush.hours}h (+${Math.round(services.rush.surcharge * 100)}%)`],
                    ] as const
                  ).map(([v, label]) => (
                    <label key={v}>
                      <input type="radio" name="speed" value={v} checked={speed === v} onChange={() => clearing('speed', setSpeed)(v)} />
                      <span>{label}</span>
                    </label>
                  ))}
                </div>
                {errMsg('speed')}
              </fieldset>
              <div>
                <label>
                  <span className="f-label">Deadline</span>
                  <input className="field" type="date" name="deadline" value={deadline} disabled={flexible} onChange={(e) => clearing('deadline', setDeadline)(e.target.value)} {...err('deadline')} />
                </label>
                <label className="check">
                  <input type="checkbox" checked={flexible} onChange={(e) => setFlexible(e.target.checked)} />
                  Flexible
                </label>
                {errMsg('deadline')}
              </div>
            </div>

            <fieldset className="f-block" aria-describedby={errors.budget ? 'err-budget' : undefined}>
              <legend className="f-label">Budget</legend>
              <div className="seg-radio">
                {F.budgets.map((b) => (
                  <label key={b}>
                    <input type="radio" name="budget" value={b} checked={budget === b} onChange={() => clearing('budget', setBudget)(b)} />
                    <span>{b}</span>
                  </label>
                ))}
              </div>
              {errMsg('budget')}
            </fieldset>

            <div className="f-block">
              <label htmlFor="brief" className="f-label">
                Tell me about it
              </label>
              <div className="brief-wrap">
                <textarea className="field" id="brief" name="brief" rows={5} placeholder={F.briefPlaceholder} value={brief} onChange={(e) => onBrief(e.target.value)} {...err('brief')} />
                <span className="glow" ref={glow} aria-hidden="true" />
              </div>
              <div className="charge" aria-hidden="true">
                <i ref={chargeBar} />
                <em>
                  POWER {Math.round(charge * 100)}%{charge >= 1 ? ' · MAX!' : ''}
                </em>
              </div>
              {errMsg('brief')}
            </div>

            <div className="f-block">
              <span className="f-label" id="refs-label">
                Reference files (optional)
              </span>
              <div className={`drop${over ? ' over' : ''}`} ref={dropRef}>
                <input
                  ref={fileInput}
                  type="file"
                  name="refs"
                  multiple
                  accept="image/*,.pdf,application/pdf"
                  aria-labelledby="refs-label refs-hint"
                  onChange={(e) => onFiles(e.target.files)}
                  onDragEnter={() => setOver(true)}
                  onDragOver={() => setOver(true)}
                  onDragLeave={() => setOver(false)}
                  onDrop={() => setOver(false)}
                  {...err('refs')}
                />
                <div className="big" aria-hidden="true">
                  Drop refs to forge ⚒
                </div>
                <small id="refs-hint">Images or PDF, up to 5 files, 10 MB each</small>
              </div>
              {files.length > 0 && (
                <ul className="files" aria-label="Selected files">
                  {files.map((f, i) => (
                    <li key={`${f.name}:${f.size}:${f.lastModified}`}>
                      ⚒ {f.name} · {f.size < 1024 * 1024 ? `${Math.max(1, Math.round(f.size / 1024))} KB` : `${(f.size / 1024 / 1024).toFixed(1)} MB`}{' '}
                      <button type="button" className="linkbtn" aria-label={`Remove ${f.name}`} onClick={() => removeFile(i)}>
                        remove
                      </button>
                    </li>
                  ))}
                  <li>
                    <button type="button" className="linkbtn" onClick={clearFiles}>
                      Clear files
                    </button>
                  </li>
                </ul>
              )}
              {errMsg('refs')}
              <div className="upl" hidden={!showProgress}>
                <sakuga-progress ref={progress} label="Uploading references" done-label="Forged ✓" />
              </div>
            </div>

            <div className="row2 f-block">
              <label>
                <span className="f-label">Name</span>
                <input className="field" name="name" autoComplete="name" required value={name} onChange={(e) => clearing('name', setName)(e.target.value)} {...err('name')} />
                {errMsg('name')}
              </label>
              <label>
                <span className="f-label">Email</span>
                <input className="field" type="email" name="email" autoComplete="email" required value={email} onChange={(e) => clearing('email', setEmail)(e.target.value)} {...err('email')} />
                {errMsg('email')}
              </label>
            </div>
            <div className="f-block">
              <label>
                <span className="f-label">Discord / Telegram / WhatsApp (optional)</span>
                <input className="field" name="contact" autoComplete="off" placeholder="@handle" value={contact} onChange={(e) => clearing('contact', setContact)(e.target.value)} {...err('contact')} />
                {errMsg('contact')}
              </label>
            </div>

            {/* honeypot: humans never see or fill this */}
            <div className="hp" aria-hidden="true">
              <label>
                Website
                <input type="text" name="website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
              </label>
            </div>
            <div className="turnstile-slot" ref={turnstileSlot} />

            <div className="submit-row">
              <sakuga-button ref={sendBtn} type="button" aria-disabled={status.kind === 'sending' ? 'true' : undefined}>
                {F.send}
              </sakuga-button>
              {status.kind === 'sending' ? <span className="sprite bot-loop sending" aria-hidden="true" /> : <span className="note">{F.sendNote}</span>}
            </div>
            {est.total > 0 && (
              <p className="est-line">
                Estimate <b>{usd(est.total)}</b>
                {est.bulk ? ` · bulk −${usd(-est.bulk)}` : ''}
                {est.rush ? ` · rush +${usd(est.rush)}` : ''} · final quote by email, nothing is charged until you approve it.
              </p>
            )}
            <p className={`form-status${status.kind === 'error' ? ' error' : ''}`} role="status" aria-live="polite">
              {status.kind === 'error' && status.text === F.errorText ? (
                <>
                  Something broke. Email me at <a href={`mailto:${site.email}`}>{site.email}</a> instead.
                </>
              ) : (
                status.text
              )}
            </p>
            <p className="alt-contact">
              Prefer email? <a href={`mailto:${site.email}`}>{site.email}</a>
            </p>
          </form>

          <aside className="summary" aria-label="Request summary">
            <Picture src="mascot/bot-working" alt="" sizes="200px" />
            <dl>
              <dt>SERVICES</dt>
              <dd>{chosen.length ? chosen.map((s) => s.no).join(' · ') : '—'}</dd>
              <dt>DELIVERY</dt>
              <dd>{speed === 'rush' ? `RUSH ${services.rush.hours}H` : 'STANDARD'}</dd>
              <dt>BUDGET</dt>
              <dd>{budget || '—'}</dd>
              <dt>FILES</dt>
              <dd>{files.length}</dd>
              {est.lines.map((l) => (
                <div key={l.id} className="est-row">
                  <dt>{l.unit ? `${l.title.toUpperCase()} ×${l.qty}` : l.addon ? `+ ${l.title.toUpperCase()}` : l.title.toUpperCase()}</dt>
                  <dd>{usd(l.subtotal)}</dd>
                </div>
              ))}
              {est.bulk ? (
                <div className="est-row">
                  <dt>BULK −{Math.round(services.bulk.discount * 100)}%</dt>
                  <dd>−{usd(-est.bulk)}</dd>
                </div>
              ) : null}
              {est.rush ? (
                <div className="est-row">
                  <dt>RUSH +{Math.round(services.rush.surcharge * 100)}%</dt>
                  <dd>+{usd(est.rush)}</dd>
                </div>
              ) : null}
              {est.minimum ? (
                <div className="est-row">
                  <dt>MIN. ORDER {usd(MIN_ORDER)}</dt>
                  <dd>+{usd(est.minimum)}</dd>
                </div>
              ) : null}
              <dt>ESTIMATE</dt>
              <dd>{est.total ? usd(est.total) : '—'}</dd>
            </dl>
            <div className="power">
              <div className="lbl">
                <span>POWER LEVEL</span>
                <span ref={pwrTxt}>0</span>
              </div>
              <div className="bar" aria-hidden="true">
                {Array.from({ length: 20 }, (_, i) => (
                  <i key={i} className={i < lvl ? (i >= 15 ? 'on hot' : 'on') : undefined} />
                ))}
              </div>
            </div>
            <p className="est">
              Estimate from the listed prices. Final quote by email; nothing is charged until you approve it. {services.bulk.label}.{MIN_ORDER ? ` Minimum order ${usd(MIN_ORDER)}.` : ''} Payment: {site.payment}.
            </p>
          </aside>
        </div>
      </div>
    </section>
  );
}
