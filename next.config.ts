import type { NextConfig } from 'next';

// Two hosts, one codebase:
//  - Cloudflare (target): static export to ./out, served by the Worker in worker/ with the form API.
//  - Vercel (interim): a normal Next build. The page extension `vercel.ts` is enabled only here, so
//    app/api/commission/route.vercel.ts (the Vercel form API) exists only on Vercel.
// Vercel sets VERCEL=1 during its builds; force either mode locally with DEPLOY_TARGET=vercel|cloudflare.
const onVercel = process.env.DEPLOY_TARGET ? process.env.DEPLOY_TARGET === 'vercel' : !!process.env.VERCEL;

const nextConfig: NextConfig = {
  ...(onVercel ? {} : { output: 'export' as const }),
  pageExtensions: onVercel ? ['tsx', 'ts', 'vercel.ts'] : ['tsx', 'ts'],
  env: {
    NEXT_PUBLIC_DEPLOY_TARGET: onVercel ? 'vercel' : 'cloudflare',
    // Public Turnstile site key (not a secret). The widget allows (www.)1202studio.com and the production
    // vercel.app alias, so it is on for production builds only; Vercel preview links run without it.
    NEXT_PUBLIC_TURNSTILE_SITE_KEY:
      process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? (!onVercel || process.env.VERCEL_ENV === 'production' ? '0x4AAAAAAGcH6uDhRcd14SNL' : ''),
  },
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
};

export default nextConfig;
