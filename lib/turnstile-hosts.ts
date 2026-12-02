// Cloudflare Turnstile is used only on the hosts its widget allows (Cloudflare → Turnstile → widget domains).
// The page shows the widget, and the form API requires a token, only on these hosts; preview deployments
// on other *.vercel.app URLs run without it. Shared by lib/turnstile.ts (client) and the form API (server).
export const TURNSTILE_SITE_KEY = '0x4AAAAAAGcH6uDhRcd14SNL';
export const TURNSTILE_HOSTS = ['1202studio.com', 'www.1202studio.com', 'anime-site-zeta-dusky.vercel.app'];
export const turnstileOn = (host: string | null | undefined) => !!host && TURNSTILE_HOSTS.includes(host.toLowerCase().split(':')[0]);
