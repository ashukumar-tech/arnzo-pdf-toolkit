const GA_ID_PATTERN = /^G-[A-Z0-9]+$/i;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function initOptionalGa4(): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const raw = (import.meta.env.VITE_GA_MEASUREMENT_ID as string | undefined)?.trim() || '';
  if (!GA_ID_PATTERN.test(raw)) return;
  if (document.getElementById('arnzo-ga4-script')) return;

  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag(...args: unknown[]) {
    window.dataLayer?.push(args);
  };
  window.gtag('js', new Date());
  window.gtag('config', raw);

  const script = document.createElement('script');
  script.id = 'arnzo-ga4-script';
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(raw)}`;
  document.head.appendChild(script);
}
