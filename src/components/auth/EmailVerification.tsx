'use client';

import React, { useState } from 'react';
import { Loader2, MailCheck, X } from 'lucide-react';
import { resendVerifyCode, verifyEmailCode } from '@/lib/api/auth-client';
import { ApiError } from '@/lib/api/client';
import { ModalPortal } from '@/components/layout/ModalPortal';
import { tNow, useT } from '@/i18n';

const describeError = (err: unknown): string =>
  err instanceof ApiError && !err.isNetworkError
    ? err.message
    : tNow().auth.account.genericError;

/** Whole days left before the account locks, at least 1 while it has not. */
const daysLeft = (deadline: string) =>
  Math.max(1, Math.ceil((Date.parse(deadline) - Date.now()) / 86_400_000));

const CodeForm: React.FC<{ email: string; onVerified: () => void }> = ({ email, onVerified }) => {
  const m = useT().auth.account;
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState<'verify' | 'resend' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isResent, setIsResent] = useState(false);

  const run = async (what: 'verify' | 'resend') => {
    setError(null);
    setIsResent(false);
    setBusy(what);
    try {
      if (what === 'verify') {
        await verifyEmailCode(code);
        onVerified();
      } else {
        await resendVerifyCode();
        setIsResent(true);
      }
    } catch (err) {
      setError(describeError(err));
    } finally {
      setBusy(null);
    }
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!busy && code.length === 6) void run('verify');
      }}
      className="space-y-3"
    >
      <p className="text-xs text-center text-slate-500 dark:text-slate-400 leading-relaxed">
        {m.verify.enterCodeBefore}
        <strong className="break-all">{email}</strong>
        {m.verify.enterCodeAfter}
      </p>
      <input
        inputMode="numeric"
        autoComplete="one-time-code"
        aria-label={m.verify.codeLabel}
        placeholder="000000"
        value={code}
        onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
        className="w-full py-3 rounded-input text-center text-2xl tracking-[0.4em] font-bold bg-slate-100 dark:bg-slate-800 border-clay border-blue-200 dark:border-slate-700 shadow-clay-inset focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      {error && (
        <p role="alert" className="text-xs font-medium text-center text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
      {isResent && (
        <p role="status" className="text-xs font-medium text-center text-green-600 dark:text-green-400">
          {m.verify.resent}
        </p>
      )}
      <button
        type="submit"
        disabled={busy !== null || code.length !== 6}
        className="w-full py-3 rounded-button bg-blue-600 hover:bg-blue-700 border-clay border-blue-400 active:scale-[0.97] disabled:opacity-60 text-white font-semibold text-sm shadow-clay flex items-center justify-center gap-2 transition-all"
      >
        {busy === 'verify' && <Loader2 className="w-4 h-4 animate-spin" />}
        <span>{m.verify.confirm}</span>
      </button>
      <button
        type="button"
        onClick={() => void run('resend')}
        disabled={busy !== null}
        className="w-full text-center text-xs font-semibold text-blue-600 dark:text-blue-400 underline disabled:opacity-60"
      >
        {busy === 'resend' ? m.verify.sending : m.verify.resend}
      </button>
    </form>
  );
};

/** Shown over every tab while the account can still be used unconfirmed. */
export const VerifyEmailBanner: React.FC<{
  email: string;
  deadline: string;
  onVerified: () => void;
}> = ({ email, deadline, onVerified }) => {
  const [isOpen, setIsOpen] = useState(false);
  const m = useT().auth.account;

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="shrink-0 w-full flex items-center gap-2 px-4 py-2 text-left text-xs font-semibold bg-amber-100 text-amber-900 dark:bg-amber-500/15 dark:text-amber-200"
      >
        <MailCheck className="w-4 h-4 shrink-0" />
        <span className="flex-1">
          {m.verify.banner(daysLeft(deadline))}
        </span>
        <span className="underline">{m.verify.enterCode}</span>
      </button>
      {isOpen && (
        <ModalPortal>
          <div className="fixed inset-0 z-50 bg-slate-950/35 backdrop-blur-md flex items-center justify-center p-4">
            <div className="w-full max-w-sm bg-white dark:bg-slate-800 rounded-[32px] p-6 shadow-clay-xl border-clay border-blue-200 dark:border-slate-700 space-y-3 animate-scaleUp">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-extrabold text-slate-900 dark:text-slate-100">
                  {m.verify.title}
                </h3>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label={m.close}
                  className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <CodeForm email={email} onVerified={onVerified} />
            </div>
          </div>
        </ModalPortal>
      )}
    </>
  );
};

/** The only screen left once the deadline passes unconfirmed. */
export const VerifyEmailGate: React.FC<{
  email: string;
  onVerified: () => void;
  onSignOut: () => void;
}> = ({ email, onVerified, onSignOut }) => {
  const m = useT().auth.account;
  return (
  <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain flex flex-col justify-center p-6 bg-slate-50 dark:bg-slate-900">
    <div className="w-full max-w-sm mx-auto space-y-4">
      <div className="text-center space-y-1">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
          {m.verify.gateTitle}
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {m.verify.gateHint}
        </p>
      </div>
      <CodeForm email={email} onVerified={onVerified} />
      <button
        type="button"
        onClick={onSignOut}
        className="w-full text-center text-xs font-semibold text-slate-500 dark:text-slate-400 underline"
      >
        {m.signOut}
      </button>
    </div>
  </div>
  );
};
