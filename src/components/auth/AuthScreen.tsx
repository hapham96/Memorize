'use client';

import React, { useEffect, useState } from 'react';
import { Mail, Lock, User, ArrowRight, Loader2, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { login, loginWithGoogle, register, MIN_PASSWORD_LENGTH } from '@/lib/api/auth-client';
import { ApiError } from '@/lib/api/client';
import { setAnalyticsUser, trackEvent } from '@/lib/analytics';
import { AuthSession } from '@/types/auth';
import { Mascot } from '@/components/mascot/Mascot';
import { GOOGLE_CLIENT_ID, GoogleSignInButton } from './GoogleSignInButton';
import { ForgotPasswordScreen } from './PasswordReset';
import { AuthMascot, AuthMascotPose } from '@/components/mascot/AuthMascot';
import { useMascotMotion } from '@/lib/mascot-motion';
import { useMascotLine } from '@/components/mascot/mascotLines';

interface AuthScreenProps {
  /**
   * Only ever called with a real session — the app has no signed-out mode.
   * `displayName` is what the user typed at registration, empty on sign-in and
   * whenever the field was left blank; the account's own name comes from the
   * session instead. `isNewAccount` is true only for `/auth/register`, which is
   * what triggers the one-time CEFR level question.
   */
  onLoginSuccess: (
    session: AuthSession,
    displayName: string,
    isNewAccount: boolean,
    passwordRemoved?: boolean,
  ) => void;
  onBack: () => void;
  initialMode?: 'login' | 'register';
}

export const AuthScreen: React.FC<AuthScreenProps> = ({
  onLoginSuccess,
  onBack,
  initialMode = 'login',
}) => {
  const [isRegister, setIsRegister] = useState(initialMode === 'register');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [name, setName] = useState('');
  const [isForgot, setIsForgot] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const greeting = useMascotLine(isRegister ? 'authRegister' : 'authLogin');
  const motionEnabled = useMascotMotion();

  // Memori watches the form: leans toward the caret in text fields, covers
  // its eyes on a hidden password and peeks when that password is shown.
  type Field = 'name' | 'email' | 'password' | 'confirm';
  const [focusedField, setFocusedField] = useState<Field | null>(null);
  const [caret, setCaret] = useState(0);
  const [celebrating, setCelebrating] = useState(false);

  // Funnel step before `sign_up`. Here rather than in the page, because the
  // form switches between sign-in and registration on its own.
  useEffect(() => {
    if (isRegister) trackEvent('register_view');
  }, [isRegister]);

  const watch = (field: Field) => ({
    onFocus: (e: React.FocusEvent<HTMLInputElement>) => {
      setFocusedField(field);
      // Email inputs don't expose selectionStart; the caret is at the end there.
      setCaret(e.currentTarget.selectionStart ?? e.currentTarget.value.length);
    },
    onBlur: () => setFocusedField(null),
    onSelect: (e: React.SyntheticEvent<HTMLInputElement>) =>
      setCaret(e.currentTarget.selectionStart ?? e.currentTarget.value.length),
  });
  // The show/hide toggle shouldn't steal focus from its field (or the paws
  // would drop on every click); keyboard focus on it still counts as the field.
  const keepFieldFocus = (field: Field) => ({
    onMouseDown: (e: React.MouseEvent) => e.preventDefault(),
    onFocus: () => setFocusedField(field),
    onBlur: () => setFocusedField(null),
  });
  const passwordShown =
    focusedField === 'password' ? showPassword : focusedField === 'confirm' ? showConfirmPassword : null;
  const mascotPose: AuthMascotPose = celebrating
    ? 'cheer'
    : passwordShown !== null
    ? passwordShown ? 'peek' : 'cover'
    : error
    ? 'sad'
    : focusedField
    ? 'look'
    : 'greet';
  // About 28 characters fill a field; past that Memori is already at the far end.
  const lookX = (Math.min(caret, 28) / 28) * 2 - 1;

  // Only what the user actually typed — the name field exists in register mode
  // alone, and an empty string lets the caller fall back to `/users/profile`.
  const typedName = () => (isRegister ? name.trim() : '');

  const switchMode = () => {
    setIsRegister((prev) => !prev);
    // The confirm field only exists in register mode, so a value left behind by
    // the other mode must not survive the switch and fail a later comparison.
    setConfirmPassword('');
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setError(null);

    const trimmedEmail = email.trim();
    const trimmedName = name.trim();
    // Surrounding whitespace is almost always a paste artefact, and sending it
    // would register a password the user can never retype. What is validated
    // and what is sent are therefore both the trimmed value.
    const trimmedPassword = password.trim();
    if (!trimmedPassword) {
      setPassword(trimmedPassword);
      setError('Vui lòng nhập mật khẩu.');
      return;
    }
    if (isRegister && trimmedPassword.length < MIN_PASSWORD_LENGTH) {
      setError(`Mật khẩu phải có ít nhất ${MIN_PASSWORD_LENGTH} ký tự.`);
      return;
    }
    if (isRegister && trimmedPassword !== confirmPassword.trim()) {
      setError('Mật khẩu xác nhận không khớp.');
      return;
    }

    setIsSubmitting(true);
    try {
      const credentials = { email: trimmedEmail, password: trimmedPassword, name: trimmedName };
      const session = isRegister ? await register(credentials) : await login(credentials);
      if (motionEnabled) {
        // One cheer beat before the screen changes.
        setCelebrating(true);
        await new Promise((resolve) => setTimeout(resolve, 900));
      }
      // `user_id` first, so the sign-in itself is attributed to the account.
      setAnalyticsUser(session.userId);
      trackEvent(isRegister ? 'sign_up' : 'login', { method: 'password' });
      onLoginSuccess(session, typedName(), isRegister);
    } catch (err) {
      showAuthError(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const showAuthError = (err: unknown) => {
    if (err instanceof ApiError && err.isNetworkError) {
      // No offline bypass: every feature needs the account, so the only way
      // forward is to retry once the server is reachable.
      setError('Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.');
    } else if (err instanceof ApiError) {
      setError(err.message);
    } else {
      setError('Đã có lỗi xảy ra. Vui lòng thử lại.');
    }
  };

  const handleGoogleCredential = async (idToken: string) => {
    if (isSubmitting) return;
    setError(null);
    setIsSubmitting(true);
    try {
      const { session, isNewAccount, passwordRemoved } = await loginWithGoogle(idToken);
      setAnalyticsUser(session.userId);
      trackEvent(isNewAccount ? 'sign_up' : 'login', { method: 'google' });
      // No typed name: the account's name comes from Google via `/users/profile`.
      onLoginSuccess(session, '', isNewAccount, passwordRemoved);
    } catch (err) {
      showAuthError(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isForgot) {
    return <ForgotPasswordScreen initialEmail={email} onBack={() => setIsForgot(false)} />;
  }

  return (
    <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain flex flex-col justify-between p-6 bg-slate-50 dark:bg-slate-900">
      {/* Top Bar */}
      <div className="flex justify-between items-center pt-2">
        <button
          onClick={onBack}
          className="text-sm font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
        >
          ← Quay lại
        </button>
      </div>

      {/* Form Container */}
      <div className="my-auto py-4">
        <div className="text-center mb-6">
          <div className="mb-2 flex justify-center">
            <AuthMascot pose={mascotPose} lookX={lookX} bubble={greeting} />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            {isRegister ? 'Tạo tài khoản' : 'Chào mừng trở lại'}
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {isRegister
              ? 'Tạo tài khoản để cùng Memo xây dựng kho từ của riêng bạn'
              : 'Đăng nhập để tiếp tục cùng Memo ôn tập từ vựng'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 max-w-sm mx-auto">
          {isRegister && (
            <div className="relative">
              <User className="w-5 h-5 absolute left-3.5 top-3.5 text-slate-400" />
              <input
                type="text"
                placeholder="Họ và tên"
                value={name}
                onChange={(e) => setName(e.target.value)}
                {...watch('name')}
                className="w-full pl-11 pr-4 py-3 rounded-input bg-slate-100 dark:bg-slate-800 border-clay border-blue-200 dark:border-slate-700 shadow-clay-inset text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
          )}

          <div className="relative">
            <Mail className="w-5 h-5 absolute left-3.5 top-3.5 text-slate-400" />
            <input
              type="email"
              placeholder="Địa chỉ email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              {...watch('email')}
              className="w-full pl-11 pr-4 py-3 rounded-input bg-slate-100 dark:bg-slate-800 border-clay border-blue-200 dark:border-slate-700 shadow-clay-inset text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div className="relative">
            <Lock className="w-5 h-5 absolute left-3.5 top-3.5 text-slate-400" />
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder={isRegister ? `Mật khẩu (tối thiểu ${MIN_PASSWORD_LENGTH} ký tự)` : 'Mật khẩu'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              {...watch('password')}
              className="w-full pl-11 pr-12 py-3 rounded-input bg-slate-100 dark:bg-slate-800 border-clay border-blue-200 dark:border-slate-700 shadow-clay-inset text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              minLength={isRegister ? MIN_PASSWORD_LENGTH : undefined}
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              {...keepFieldFocus('password')}
              aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
              className="absolute right-2 top-1.5 p-2 rounded-input text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>

          {isRegister && (
            <div className="relative">
              <Lock className="w-5 h-5 absolute left-3.5 top-3.5 text-slate-400" />
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                placeholder="Nhập lại mật khẩu"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                {...watch('confirm')}
                className="w-full pl-11 pr-12 py-3 rounded-input bg-slate-100 dark:bg-slate-800 border-clay border-blue-200 dark:border-slate-700 shadow-clay-inset text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                autoComplete="new-password"
                required
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                {...keepFieldFocus('confirm')}
                aria-label={showConfirmPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                className="absolute right-2 top-1.5 p-2 rounded-input text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          )}

          {!isRegister && (
            <div className="text-right">
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setIsForgot(true);
                }}
                className="text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400"
              >
                Quên mật khẩu?
              </button>
            </div>
          )}

          {error && (
            <div className="flex items-start gap-2 p-3 rounded-input bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <p className="text-xs font-medium whitespace-pre-line">{error}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 rounded-button bg-blue-600 hover:bg-blue-700 border-clay border-blue-400 active:shadow-clay-inset active:scale-[0.97] active:shadow-clay-inset disabled:opacity-60 disabled:cursor-not-allowed disabled:active:scale-100 text-white font-semibold text-sm shadow-clay flex items-center justify-center gap-2 transition-all mt-2"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{isRegister ? 'Đang tạo tài khoản…' : 'Đang đăng nhập…'}</span>
              </>
            ) : (
              <>
                <span>{isRegister ? 'Tạo tài khoản' : 'Đăng nhập'}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

        </form>

        {GOOGLE_CLIENT_ID && (
          <div className="max-w-sm mx-auto mt-5">
            <div className="flex items-center gap-3 mb-4">
              <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700" />
              <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">hoặc</span>
              <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700" />
            </div>
            <GoogleSignInButton
              isRegister={isRegister}
              disabled={isSubmitting}
              onCredential={handleGoogleCredential}
              onLoadError={() => setError('Không tải được đăng nhập Google. Bạn vẫn có thể dùng email.')}
            />
          </div>
        )}

        <p className="text-[11px] text-center text-slate-400 mt-5 max-w-sm mx-auto leading-relaxed">
          Kho từ và tiến độ ôn tập được lưu theo tài khoản, nên bạn cần đăng nhập
          để sử dụng ứng dụng.
        </p>
      </div>

      {/* Footer Toggle */}
      <div className="text-center pb-4">
        <button
          onClick={switchMode}
          className="text-xs text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400"
        >
          {isRegister ? (
            <>Đã có tài khoản? <span className="font-bold underline">Đăng nhập</span></>
          ) : (
            <>Chưa có tài khoản? <span className="font-bold underline">Đăng ký ngay</span></>
          )}
        </button>
      </div>
    </div>
  );
};
