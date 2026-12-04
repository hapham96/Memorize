// The token of a mailed reset link (`/app#reset=TOKEN`). It arrives after `#`
// so no server sees it, and is moved out of the address bar before analytics
// can read the page's URL.

const KEY = 'memorize_reset_token';

/** Runs inline in `<head>`, ahead of the analytics bootstrap. */
export const PASSWORD_RESET_BOOTSTRAP_SCRIPT = `try{var m=/^#reset=([\\w-]+)$/.exec(location.hash);if(m){history.replaceState(null,'',location.pathname+location.search);sessionStorage.setItem('${KEY}',m[1])}}catch(e){}`;

/** sessionStorage, so a reload keeps the form and a later visit doesn't. */
export function loadResetToken(): string | null {
  try {
    return sessionStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function clearResetToken(): void {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    // Storage blocked: there was nothing to remove.
  }
}
