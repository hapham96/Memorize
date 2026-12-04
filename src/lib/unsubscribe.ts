// The token of a Comeback Mail's unsubscribe link (`/app#unsubscribe=TOKEN`),
// handled like a reset link: see `password-reset.ts`.

const KEY = 'memorize_unsubscribe_token';

/** Runs inline in `<head>`, ahead of the analytics bootstrap. */
export const UNSUBSCRIBE_BOOTSTRAP_SCRIPT = `try{var u=/^#unsubscribe=([\w.-]+)$/.exec(location.hash);if(u){history.replaceState(null,'',location.pathname+location.search);sessionStorage.setItem('${KEY}',u[1])}}catch(e){}`;

export function loadUnsubscribeToken(): string | null {
  try {
    return sessionStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function clearUnsubscribeToken(): void {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    // Storage blocked: there was nothing to remove.
  }
}
