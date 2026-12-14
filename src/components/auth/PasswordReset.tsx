'use client';

import React, { useState } from 'react';
import { AlertCircle, Loader2, Lock, Mail } from 'lucide-react';
import {
  forgotPassword,
  resetPassword,
  unsubscribeComebackMail,
  MIN_PASSWORD_LENGTH,
} from '@/lib/api/auth-client';
import { ApiError } from '@/lib/api/client';
import { tNow, useT } from '@/i18n';

const inputClass =
  'w-full pl-11 pr-4 py-3 rounded-input bg-slate-100 dark:bg-slate-800 border-clay border-blue-200 dark:border-slate-700 shadow-clay-inset text-sm focus:outline-none focus:ring-2 focus:ring-blue-500';
const buttonClass =
  'w-full py-3.5 rounded-button bg-blue-600 hover:bg-blue-700 border-clay border-blue-400 active:scale-[0.97] disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold text-sm shadow-clay flex items-center justify-center gap-2 transition-all';
const linkClass =
  'w-full text-center text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 underline';

const describeError = (err: unknown): string => {
  if (err instanceof ApiError && err.isNetworkError) {
    return tNow().auth.account.networkError;
  }
  // 400 (dead link) and 429 already come worded for the user.
  if (err instanceof ApiError && (err.status === 400 || err.status === 429)) {
    return err.message;
  }
  return tNow().auth.account.genericErrorLater;
};

const Shell: React.FC<{ title: string; hint: string; children: React.ReactNode }> = ({
  title,
  hint,
  children,
}) => (
  <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain flex flex-col justify-center p-6 bg-slate-50 dark:bg-slate-900">
    <div className="w-full max-w-sm mx-auto space-y-4">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{title}</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{hint}</p>
      </div>
      {children}
    </div>
  </div>
);

const ErrorNote: React.FC<{ message: string }> = ({ message }) => (
  <div
    role="alert"
    className="flex items-start gap-2 p-3 rounded-input bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400"
  >
    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
    <p className="text-xs font-medium">{message}</p>
  </div>
);

/** Asks for the mail. The answer never says whether the email has an account. */
export const ForgotPasswordScreen: React.FC<{ initialEmail: string; onBack: () => void }> = ({
  initialEmail,
  onBack,
}) => {
  const m = useT().auth.account;
  const [email, setEmail] = useState(initialEmail);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setError(null);
    setIsSubmitting(true);
    try {
      await forgotPassword(email.trim());
      setIsSent(true);
    } catch (err) {
      setError(describeError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Shell
      title={m.forgot.title}
      hint={isSent ? m.forgot.sentHint(email.trim()) : m.forgot.hint}
    >
      {isSent ? (
        <p className="text-sm text-center text-slate-600 dark:text-slate-300">
          {m.forgot.spamBefore}
          <strong>{m.forgot.spam}</strong>
          {m.forgot.spamAfter}
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="relative">
            <Mail className="w-5 h-5 absolute left-3.5 top-3.5 text-slate-400" />
            <input
              type="email"
              placeholder={m.forgot.email}
              aria-label={m.forgot.email}
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
              required
            />
          </div>
          {error && <ErrorNote message={error} />}
          <button type="submit" disabled={isSubmitting} className={buttonClass}>
            {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{m.forgot.send}</span>
          </button>
        </form>
      )}
      <button type="button" onClick={onBack} className={linkClass}>
        {m.forgot.back}
      </button>
    </Shell>
  );
};

/** Opened by the mailed link, signed in or not. */
export const ResetPasswordScreen: React.FC<{
  token: string;
  /** The password changed: every session of that account is now dead. */
  onDone: () => void;
  onCancel: () => void;
}> = ({ token, onDone, onCancel }) => {
  const m = useT().auth.account;
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDone, setIsDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setError(null);
    // Trimmed like the sign-in form, so what is saved is what can be retyped.
    const next = password.trim();
    if (next.length < MIN_PASSWORD_LENGTH) {
      setError(m.passwordTooShort(MIN_PASSWORD_LENGTH));
      return;
    }
    if (next !== confirm.trim()) {
      setError(m.passwordMismatch);
      return;
    }
    setIsSubmitting(true);
    try {
      await resetPassword(token, next);
      setIsDone(true);
    } catch (err) {
      setError(describeError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isDone) {
    return (
      <Shell title={m.reset.doneTitle} hint={m.reset.doneHint}>
        <button type="button" onClick={onDone} className={buttonClass}>
          {m.signIn}
        </button>
      </Shell>
    );
  }

  const field = (value: string, onChange: (v: string) => void, label: string) => (
    <div className="relative">
      <Lock className="w-5 h-5 absolute left-3.5 top-3.5 text-slate-400" />
      <input
        type="password"
        placeholder={label}
        aria-label={label}
        autoComplete="new-password"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={inputClass}
        required
      />
    </div>
  );

  return (
    <Shell title={m.reset.title} hint={m.reset.hint(MIN_PASSWORD_LENGTH)}>
      <form onSubmit={handleSubmit} className="space-y-3">
        {field(password, setPassword, m.reset.newPassword)}
        {field(confirm, setConfirm, m.reset.confirmPassword)}
        {error && <ErrorNote message={error} />}
        <button type="submit" disabled={isSubmitting} className={buttonClass}>
          {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
          <span>{m.savePassword}</span>
        </button>
      </form>
      <button type="button" onClick={onCancel} className={linkClass}>
        {m.reset.skip}
      </button>
    </Shell>
  );
};

/** Opened by a Comeback Mail, signed in or not. A button, so opening the link alone changes nothing. */
export const UnsubscribeScreen: React.FC<{ token: string; onClose: () => void }> = ({
  token,
  onClose,
}) => {
  const m = useT().auth.account;
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDone, setIsDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleUnsubscribe = async () => {
    setError(null);
    setIsSubmitting(true);
    try {
      await unsubscribeComebackMail(token);
      setIsDone(true);
    } catch (err) {
      setError(describeError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Shell
      title={isDone ? m.unsubscribe.doneTitle : m.unsubscribe.title}
      hint={isDone ? m.unsubscribe.doneHint : m.unsubscribe.hint}
    >
      {error && <ErrorNote message={error} />}
      {!isDone && (
        <button
          type="button"
          onClick={handleUnsubscribe}
          disabled={isSubmitting}
          className={buttonClass}
        >
          {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
          <span>{m.unsubscribe.confirm}</span>
        </button>
      )}
      <button type="button" onClick={onClose} className={linkClass}>
        {m.unsubscribe.openApp}
      </button>
    </Shell>
  );
};
