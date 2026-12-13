type Widget = {
  render(
    container: HTMLElement,
    options: {
      sitekey: string;
      action: string;
      execution: 'execute';
      'response-field': false;
      callback: (token: string) => void;
      'error-callback': () => void;
      'expired-callback': () => void;
      'timeout-callback': () => void;
    },
  ): string;
  execute(widget: string): void;
  remove(widget: string): void;
};

let loading: Promise<Widget> | undefined;

function loadWidget(): Promise<Widget> {
  const browser = window as Window & { turnstile?: Widget };
  if (browser.turnstile) return Promise.resolve(browser.turnstile);
  if (loading) return loading;
  loading = new Promise<Widget>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async = true;

    function fail() {
      window.clearTimeout(timer);
      script.onload = null;
      script.onerror = null;
      script.remove();
      reject(new Error('Verification could not load. Check your connection and try again.'));
    }
    const timer = window.setTimeout(fail, 12000);
    script.onerror = fail;
    script.onload = () => {
      if (!browser.turnstile) return fail();
      window.clearTimeout(timer);
      resolve(browser.turnstile);
    };
    document.head.append(script);
  }).catch((error: unknown) => {
    loading = undefined;
    throw error;
  });
  return loading;
}

export const siteKey =
  process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() ||
  (process.env.NODE_ENV === 'development' ? '1x00000000000000000000BB' : '');

export async function getVerification(container: HTMLElement, action: string, signal: AbortSignal) {
  const turnstile = await loadWidget();
  signal.throwIfAborted();
  let widget: string | undefined;
  let timer: number | undefined;
  let cancel: (() => void) | undefined;

  try {
    return await new Promise<string>((resolve, reject) => {
      const fail = () => reject(new Error('Verification failed. Please try again.'));
      cancel = () => reject(signal.reason);
      signal.addEventListener('abort', cancel, { once: true });
      timer = window.setTimeout(fail, 20000);
      widget = turnstile.render(container, {
        sitekey: siteKey,
        action,
        execution: 'execute',
        'response-field': false,
        callback: resolve,
        'error-callback': fail,
        'expired-callback': fail,
        'timeout-callback': fail,
      });
      turnstile.execute(widget);
    });
  } finally {
    if (timer !== undefined) window.clearTimeout(timer);
    if (cancel) signal.removeEventListener('abort', cancel);
    if (widget) turnstile.remove(widget);
  }
}
