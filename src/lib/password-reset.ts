// The token of a mailed reset link (`/app#reset=TOKEN`). It arrives after `#`
// so no server sees it, and is moved out of the address bar before analytics
// can read the page's URL.

const KEY = 'memorize_reset_token';
// `/app#verify=TOKEN`, the link confirming an email, is handled the same way.
const VERIFY_KEY = 'memorize_verify_token';

/** Runs inline in `<head>`, ahead of the analytics bootstrap. */
export const PASSWORD_RESET_BOOTSTRAP_SCRIPT = `try{var m=/^#(reset|verify)=([\\w-]+)$/.exec(location.hash);if(m){history.replaceState(null,'',location.pathname+location.search);sessionStorage.setItem(m[1]==='reset'?'${KEY}':'${VERIFY_KEY}',m[2])}}catch(e){}`;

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

export function loadVerifyToken(): string | null {
  try {
    return sessionStorage.getItem(VERIFY_KEY);
  } catch {
    return null;
  }
}

export function clearVerifyToken(): void {
  try {
    sessionStorage.removeItem(VERIFY_KEY);
  } catch {
    // Storage blocked: there was nothing to remove.
  }
}
