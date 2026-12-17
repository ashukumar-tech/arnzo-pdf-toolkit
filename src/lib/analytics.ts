const GA_ID_PATTERN = /^G-[A-Z0-9]+$/i;
const GA_PLACEHOLDER_PATTERN = /^G-X+$/i;
const GTM_ID_PATTERN = /^GTM-[A-Z0-9]+$/i;
const DEFAULT_GTM_ID = 'GTM-TK4CFCKW';
const EXCLUDED_PREFIXES = [
  '/admin',
  '/portal',
  '/account',
  '/login',
  '/inquiries',
  '/submit-inquiry',
  '/super-admin',
];

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

let initialized = false;

export function getGaMeasurementId(): string | null {
  const raw = (import.meta.env.VITE_GA_MEASUREMENT_ID as string | undefined)?.trim() || '';
  if (!GA_ID_PATTERN.test(raw) || GA_PLACEHOLDER_PATTERN.test(raw)) return null;
  return raw;
}

export function getGtmId(): string | null {
  const raw = (import.meta.env.VITE_GTM_ID as string | undefined)?.trim() || DEFAULT_GTM_ID;
  return GTM_ID_PATTERN.test(raw) ? raw : null;
}

export function initAnalytics(): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (initialized) return;

  const pathname = (window.location.pathname || '/').toLowerCase();
  if (EXCLUDED_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`))) return;

  const gaId = getGaMeasurementId();
  const gtmId = getGtmId();
  if (!gaId && !gtmId) return;

  initialized = true;
  window.dataLayer = window.dataLayer || [];

  if (gtmId && !document.getElementById('arnzo-gtm-script')) {
    window.dataLayer.push({
      'gtm.start': Date.now(),
      event: 'gtm.js',
    });
    const gtmScript = document.createElement('script');
    gtmScript.id = 'arnzo-gtm-script';
    gtmScript.async = true;
    gtmScript.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmId)}`;
    document.head.appendChild(gtmScript);
  }

  if (gaId && !document.getElementById('arnzo-ga4-script')) {
    window.gtag = function gtag(...args: unknown[]) {
      window.dataLayer?.push(args);
    };
    window.gtag('js', new Date());
    window.gtag('config', gaId, { send_page_view: false });

    const script = document.createElement('script');
    script.id = 'arnzo-ga4-script';
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
    document.head.appendChild(script);
  }

  const fullPath = `${window.location.pathname || '/'}${window.location.search || ''}`;
  if (gtmId) {
    window.dataLayer.push({
      event: 'page_view',
      page_path: fullPath,
      page_location: window.location.href,
      page_title: document.title,
    });
  }

  if (gaId) {
    window.gtag?.('event', 'page_view', {
      page_path: fullPath,
      page_location: window.location.href,
      page_title: document.title,
    });
  }
}

export const initOptionalGa4 = initAnalytics;
