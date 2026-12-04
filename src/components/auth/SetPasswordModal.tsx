'use client';

import React, { useState } from 'react';
import { AlertCircle, Loader2 } from 'lucide-react';
import { MIN_PASSWORD_LENGTH, updatePassword } from '@/lib/api/auth-client';
import { ApiError } from '@/lib/api/client';
import { ModalPortal } from '@/components/layout/ModalPortal';
import { AuthSession } from '@/types/auth';

const inputClass =
  'w-full px-4 py-3 rounded-input bg-slate-100 dark:bg-slate-800 border-clay border-blue-200 dark:border-slate-700 shadow-clay-inset text-sm focus:outline-none focus:ring-2 focus:ring-blue-500';

/** The invitation to set a password after a Google sign-in; never forced. */
export const SetPasswordModal: React.FC<{
  /** The account had one, removed because its email was never confirmed. */
  wasRemoved: boolean;
  onSaved: (session: AuthSession) => void;
  onLater: () => void;
}> = ({ wasRemoved, onSaved, onLater }) => {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setError(null);
    // Trimmed like the sign-in form, so what is saved is what can be retyped.
    const next = password.trim();
    if (next.length < MIN_PASSWORD_LENGTH) {
      setError(`Mật khẩu phải có ít nhất ${MIN_PASSWORD_LENGTH} ký tự.`);
      return;
    }
    if (next !== confirm.trim()) {
      setError('Mật khẩu xác nhận không khớp.');
      return;
    }
    setIsSubmitting(true);
    try {
      const session = await updatePassword({ newPassword: next });
      if (session) onSaved(session);
      else onLater();
    } catch (err) {
      setError(
        err instanceof ApiError && !err.isNetworkError
          ? err.message
          : 'Không lưu được mật khẩu. Vui lòng thử lại.',
      );
      setIsSubmitting(false);
    }
  };

  return (
    <ModalPortal>
      <div className="fixed inset-0 z-50 bg-slate-950/35 backdrop-blur-md flex items-center justify-center p-4">
        <form
          onSubmit={handleSubmit}
          className="w-full max-w-md bg-white dark:bg-slate-800 rounded-[32px] p-6 shadow-clay-xl border-clay border-blue-200 dark:border-slate-700 space-y-3 animate-scaleUp max-h-[90dvh] overflow-y-auto overscroll-contain"
        >
          <h3 className="text-xl font-extrabold text-center text-slate-900 dark:text-slate-100">
            Đặt mật khẩu
          </h3>
          <p className="text-xs text-center text-slate-500 dark:text-slate-400 leading-relaxed">
            {wasRemoved
              ? 'Email này chưa từng được xác nhận, nên mật khẩu cũ đã được gỡ để bảo vệ tài khoản. Đặt mật khẩu mới nếu bạn muốn đăng nhập bằng email.'
              : 'Để lần sau đăng nhập được bằng email, không cần Google.'}
          </p>
          <input
            type="password"
            placeholder={`Mật khẩu (tối thiểu ${MIN_PASSWORD_LENGTH} ký tự)`}
            aria-label="Mật khẩu"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputClass}
          />
          <input
            type="password"
            placeholder="Nhập lại mật khẩu"
            aria-label="Nhập lại mật khẩu"
            autoComplete="new-password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            className={inputClass}
          />
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 p-3 rounded-input bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <p className="text-xs font-medium whitespace-pre-line">{error}</p>
            </div>
          )}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 rounded-button bg-blue-600 hover:bg-blue-700 border-clay border-blue-400 active:scale-[0.97] disabled:opacity-60 text-white font-semibold text-sm shadow-clay flex items-center justify-center gap-2 transition-all"
          >
            {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>Lưu mật khẩu</span>
          </button>
          <button
            type="button"
            onClick={onLater}
            className="w-full text-center text-xs font-semibold text-slate-500 dark:text-slate-400 underline"
          >
            Để sau
          </button>
        </form>
      </div>
    </ModalPortal>
  );
};
