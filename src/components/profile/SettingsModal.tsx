'use client';

import React from 'react';
import {
  X,
  Sun,
  Moon,
  Volume2,
  Bell,
  Target,
  Trash2,
  AlertCircle,
  GraduationCap,
  HelpCircle,
  Sparkles,
  Check,
  HandHelping,
} from 'lucide-react';
import { ACCENTS, DEFAULT_ACCENT } from '@/lib/accent';
import { LEVEL_BANDS, STUDY_AIMS } from '@/data/studyAims';
import { AppSettings } from '@/lib/storage';
import { NotificationPermissionState } from '@/lib/notifications';
import { PushSubscriptionStatus } from '@/hooks/usePushSubscription';
import { ModalPortal } from '@/components/layout/ModalPortal';

interface SettingsModalProps {
  settings: AppSettings;
  onUpdateSettings: (newSettings: Partial<AppSettings>) => void;
  onResetProgress: () => void;
  onClose: () => void;
  /** Replays the app tour a new account is shown after sign-up. */
  onOpenGuide?: () => void;
  notificationPermission?: NotificationPermissionState;
  /** Must be triggered by this click — browsers reject the prompt otherwise. */
  onRequestNotificationPermission?: () => void;
  /** Drives the push-subscribe status hint below the toggle; owned by usePushSubscription. */
  pushStatus?: PushSubscriptionStatus;
}

interface ToggleRowProps {
  icon: React.ReactNode;
  title: string;
  hint: string;
  checked: boolean;
  onToggle: () => void;
}

/** One settings switch row. Shared so every row has the same height, padding and switch. */
const ToggleRow: React.FC<ToggleRowProps> = ({ icon, title, hint, checked, onToggle }) => (
  <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border-clay border-blue-200 dark:border-slate-800">
    <div className="flex items-center gap-3 min-w-0">
      <span className="shrink-0">{icon}</span>
      <div className="min-w-0">
        <p className="text-xs font-bold text-slate-800 dark:text-slate-200">{title}</p>
        <p className="text-[10px] text-slate-400 leading-snug">{hint}</p>
      </div>
    </div>
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={title}
      onClick={onToggle}
      className={`shrink-0 w-11 h-6 rounded-full transition-colors relative ${
        checked ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-700'
      }`}
    >
      <span
        className={`block w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${
          checked ? 'translate-x-5' : 'translate-x-0.5'
        }`}
      />
    </button>
  </div>
);

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  onUpdateSettings,
  onResetProgress,
  onClose,
  onOpenGuide,
  notificationPermission = 'unsupported',
  onRequestNotificationPermission,
  pushStatus = 'idle',
}) => {
  const handleToggleNotifications = () => {
    const next = !settings.notifications;
    onUpdateSettings({ notifications: next });
    // Enabling is a user gesture, so it is the right moment to ask the browser.
    if (next && notificationPermission === 'default') {
      onRequestNotificationPermission?.();
    }
  };

  return (
    <ModalPortal>
      <div className="fixed inset-0 z-50 bg-slate-950/35 backdrop-blur-md flex items-center justify-center p-4">
        <div className="w-full max-w-md sm:max-w-lg bg-white dark:bg-slate-800 rounded-[32px] p-6 md:p-8 shadow-clay-xl border-clay border-blue-200 dark:border-slate-700 space-y-6 animate-scaleUp max-h-[90dvh] overflow-y-auto overscroll-contain">
          {/* Header */}
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-extrabold text-slate-900 dark:text-slate-100">
              Settings
            </h3>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Appearance Mode */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Appearance
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => onUpdateSettings({ theme: "light" })}
                className={`p-3 rounded-button border text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                  settings.theme === "light"
                    ? "bg-blue-600 text-white border-blue-600 shadow-clay-sm"
                    : "bg-slate-100 dark:bg-slate-700 border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200"
                }`}
              >
                <Sun className="w-4 h-4" />
                <span>Light</span>
              </button>

              <button
                onClick={() => onUpdateSettings({ theme: "dark" })}
                className={`p-3 rounded-button border text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                  settings.theme === "dark"
                    ? "bg-blue-600 text-white border-blue-600 shadow-clay-sm"
                    : "bg-slate-100 dark:bg-slate-700 border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200"
                }`}
              >
                <Moon className="w-4 h-4" />
                <span>Dark</span>
              </button>
            </div>
          </div>

          {/* Theme colour: every swatch previews live, since the change is instant. */}
          <div className="space-y-2">
            <label
              id="accent-label"
              className="text-xs font-bold text-slate-400 uppercase tracking-wider"
            >
              Theme Color
            </label>
            <div
              role="radiogroup"
              aria-labelledby="accent-label"
              className="grid grid-cols-5 gap-2"
            >
              {ACCENTS.map((accent) => {
                const selected =
                  (settings.accent ?? DEFAULT_ACCENT) === accent.id;
                return (
                  <button
                    key={accent.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => onUpdateSettings({ accent: accent.id })}
                    className={`flex flex-col items-center gap-1.5 py-2 px-0.5 rounded-2xl border transition-all cursor-pointer ${
                      selected
                        ? "border-blue-500 bg-blue-50 dark:bg-blue-500/15 shadow-clay-sm"
                        : "border-transparent hover:bg-slate-100 dark:hover:bg-slate-700"
                    }`}
                  >
                    <span
                      className="w-9 h-9 rounded-full flex items-center justify-center ring-2 ring-white dark:ring-slate-800 shadow-clay-sm"
                      style={{ backgroundColor: accent.swatch }}
                    >
                      {selected && (
                        <Check className="w-4 h-4 text-white" strokeWidth={3} />
                      )}
                    </span>
                    <span className="text-[10px] font-semibold text-slate-600 dark:text-slate-300 leading-tight text-center whitespace-nowrap">
                      {accent.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Toggles: one grouped list, so every row sits the same distance apart. */}
          <div className="space-y-2">
            <ToggleRow
              icon={<Volume2 className="w-5 h-5 text-blue-500" />}
              title="Sound Effects"
              hint="Play correct/incorrect audio feedback"
              checked={settings.soundEnabled}
              onToggle={() =>
                onUpdateSettings({ soundEnabled: !settings.soundEnabled })
              }
            />
            <ToggleRow
              icon={<Sparkles className="w-5 h-5 text-sky-500" />}
              title="Hoạt ảnh mascot"
              hint="Memori chuyển động và phản ứng theo bạn"
              checked={settings.mascotAnimations}
              onToggle={() =>
                onUpdateSettings({
                  mascotAnimations: !settings.mascotAnimations,
                })
              }
            />
            <ToggleRow
              icon={<Bell className="w-5 h-5 text-amber-500" />}
              title="Nhắc ôn tập"
              hint="Tối đa 2 nhắc ôn mỗi ngày, thêm nhắc giữ chuỗi lúc 20:00"
              checked={settings.notifications}
              onToggle={handleToggleNotifications}
            />

            {settings.notifications && (
              <>
                {/* Browser permission — without it there is no reminder. */}
                {notificationPermission === "default" && (
                  <button
                    onClick={onRequestNotificationPermission}
                    className="w-full p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border-clay border-amber-300 dark:border-amber-900/50 text-[11px] font-bold text-amber-700 dark:text-amber-300 flex items-center justify-center gap-2 hover:bg-amber-100 dark:hover:bg-amber-950/50 transition-colors"
                  >
                    <Bell className="w-4 h-4" />
                    <span>Bật thông báo trình duyệt</span>
                  </button>
                )}

                {notificationPermission === "denied" && (
                  <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800 border-clay border-blue-200 dark:border-slate-700 text-[11px] text-slate-500 dark:text-slate-400 flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 flex-shrink-0 mt-px" />
                    <span>
                      Trình duyệt đang chặn thông báo. Mở cài đặt trình duyệt để
                      cho phép thì mới nhận được nhắc nhở.
                    </span>
                  </div>
                )}

                {notificationPermission === "unsupported" && (
                  <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800 border-clay border-blue-200 dark:border-slate-700 text-[11px] text-slate-500 dark:text-slate-400 flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 flex-shrink-0 mt-px" />
                    <span>
                      Trình duyệt không hỗ trợ thông báo nên không nhắc được.
                    </span>
                  </div>
                )}

                {/* Push subscribe status — silent on success, since the toggle already shows on. */}
                {/* Only when notifications themselves work: a browser with no
                  Notification API already said so above, and two hints for the
                  same limitation read as two separate problems. */}
                {pushStatus === "unsupported" &&
                  notificationPermission !== "unsupported" && (
                    <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800 border-clay border-blue-200 dark:border-slate-700 text-[11px] text-slate-500 dark:text-slate-400 flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 flex-shrink-0 mt-px" />
                      <span>
                        Trình duyệt không hỗ trợ thông báo đẩy nên không nhắc
                        được.
                      </span>
                    </div>
                  )}

                {pushStatus === "subscribing" && (
                  <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800 border-clay border-blue-200 dark:border-slate-700 text-[11px] text-slate-500 dark:text-slate-400 flex items-start gap-2">
                    <Bell className="w-4 h-4 flex-shrink-0 mt-px" />
                    <span>Đang bật thông báo đẩy…</span>
                  </div>
                )}

                {pushStatus === "error" && (
                  <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border-clay border-amber-300 dark:border-amber-900/50 text-[11px] text-amber-700 dark:text-amber-300 flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 flex-shrink-0 mt-px" />
                    <span>
                      Không đăng ký được thông báo đẩy, thử tắt rồi bật lại nhé.
                    </span>
                  </div>
                )}

                {/* Quiet hours */}
                <ToggleRow
                  icon={<Moon className="w-5 h-5 text-indigo-400" />}
                  title="Không làm phiền"
                  hint={`Tắt nhắc nhở từ ${settings.quietHoursStart}:00 đến ${settings.quietHoursEnd}:00`}
                  checked={settings.quietHoursEnabled}
                  onToggle={() =>
                    onUpdateSettings({
                      quietHoursEnabled: !settings.quietHoursEnabled,
                    })
                  }
                />
              </>
            )}
          </div>

          {/* The two answers to the question asked after sign-up. */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
              <GraduationCap className="w-4 h-4 text-blue-500" />
              <span>Mục tiêu học của bạn là gì?</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {STUDY_AIMS.map((aim) => (
                <button
                  key={aim.id}
                  type="button"
                  aria-pressed={settings.studyAim === aim.id}
                  onClick={() => onUpdateSettings({ studyAim: aim.id })}
                  className={`py-2.5 rounded-button text-xs font-bold border transition-all ${
                    settings.studyAim === aim.id
                      ? "bg-blue-600 text-white border-blue-600 shadow-clay-sm"
                      : "bg-slate-100 dark:bg-slate-700 border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200"
                  }`}
                >
                  {aim.emoji} {aim.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
              <HandHelping className="w-4 h-4 text-blue-500" />
              <span>Trình độ hiện tại ?</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {LEVEL_BANDS.map((band) => {
                const selected =
                  !!settings.cefrLevel &&
                  band.covers.includes(settings.cefrLevel);
                return (
                  <button
                    key={band.value}
                    type="button"
                    aria-pressed={selected}
                    title={band.hint}
                    onClick={() => onUpdateSettings({ cefrLevel: band.value })}
                    className={`py-2.5 rounded-button text-xs font-bold border transition-all ${
                      selected
                        ? "bg-blue-600 text-white border-blue-600 shadow-clay-sm"
                        : "bg-slate-100 dark:bg-slate-700 border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200"
                    }`}
                  >
                    {band.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Daily Word Goal */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
              <Target className="w-4 h-4 text-emerald-500" />
              <span>Daily Word Goal</span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {[5, 10, 20, 30].map((goal) => (
                <button
                  key={goal}
                  onClick={() => onUpdateSettings({ dailyGoal: goal })}
                  className={`py-2.5 rounded-button text-xs font-bold border transition-all ${
                    settings.dailyGoal === goal
                      ? "bg-emerald-600 text-white border-emerald-600"
                      : "bg-slate-100 dark:bg-slate-700 border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200"
                  }`}
                >
                  {goal} words
                </button>
              ))}
            </div>
          </div>

          {/* App tour */}
          {onOpenGuide && (
            <button
              onClick={onOpenGuide}
              className="w-full py-3 rounded-button bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 text-xs font-bold border-2 border-blue-200 dark:border-slate-700 flex items-center justify-center gap-2 hover:bg-blue-100 dark:hover:bg-blue-950/60 transition-all"
            >
              <HelpCircle className="w-4 h-4" />
              <span>Hướng dẫn sử dụng</span>
            </button>
          )}

          {/* Reset Data Option */}
          <div className="pt-2 border-t border-slate-200 dark:border-slate-700">
            <button
              onClick={() => {
                if (
                  confirm(
                    "Xoá dữ liệu đã lưu trên máy này? XP, cấp, chuỗi ngày và từ vựng trên tài khoản vẫn được giữ.",
                  )
                ) {
                  onResetProgress();
                }
              }}
              className="w-full py-3 rounded-button bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 text-xs font-bold border border-red-200/50 flex items-center justify-center gap-2 hover:bg-red-100 transition-all"
            >
              <Trash2 className="w-4 h-4" />
              <span>Xoá dữ liệu trên máy này</span>
            </button>
          </div>
        </div>
      </div>
    </ModalPortal>
  );
};
