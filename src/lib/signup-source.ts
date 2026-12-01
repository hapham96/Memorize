// Where a Sign-up came from: the `src` of the link the visitor arrived on.
// A cookie rather than localStorage, because the landing page and the app are
// different origins that only share the parent domain.

const COOKIE = 'memorize_src';
const DAYS = 30;

/**
 * Runs inline in `<head>`, before any "start" button can be clicked. The pattern
 * is the backend's: anything else is ignored.
 */
export const SIGNUP_SOURCE_BOOTSTRAP_SCRIPT = `try{var s=new URLSearchParams(location.search).get('src');if(s&&/^[A-Za-z0-9-]{1,32}$/.test(s)){var d=/(^|\\.)memoraise\\.pro\\.vn$/.test(location.hostname)?';domain=memoraise.pro.vn;secure':'';document.cookie='${COOKIE}='+s+';path=/;max-age=${DAYS * 24 * 60 * 60};samesite=lax'+d}}catch(e){}`;

/** The remembered source, to send along when an account may be created. */
export function loadSignupSource(): string | undefined {
  if (typeof document === 'undefined') return undefined;
  return new RegExp(`(?:^|; )${COOKIE}=([A-Za-z0-9-]{1,32})(?:;|$)`).exec(document.cookie)?.[1];
}
