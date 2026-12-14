'use client';

import React from 'react';
import { Home, BookOpen, BarChart3, User, Plus, Settings, type LucideIcon } from 'lucide-react';
import { ActiveTab } from '@/types';
import { SITE_NAME } from '@/lib/site';
import { Mascot } from '@/components/mascot/Mascot';
import { ContactIconRow } from '@/components/common/ContactLinks';
import { useT } from '@/i18n';

/** Tab order and icons; labels come from `nav.tabs`, keyed by the tab id. */
export const NAV_TABS: { id: ActiveTab; icon: LucideIcon }[] = [
  { id: 'home', icon: Home },
  { id: 'learn', icon: BookOpen },
  { id: 'stats', icon: BarChart3 },
  { id: 'profile', icon: User },
];

interface BottomNavProps {
  activeTab: ActiveTab;
  onChangeTab: (tab: ActiveTab) => void;
}

/**
 * Phone and tablet navigation: a floating glass tab bar, as on iOS. Hidden
 * from `lg` up, where `SideNav` takes over.
 */
export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onChangeTab }) => {
  const t = useT();
  return (
    <nav
      aria-label={t.nav.mainNav}
      className="lg:hidden absolute bottom-[max(0.875rem,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 w-[calc(100%-1.5rem)] max-w-sm sm:max-w-md z-40"
    >
      <div className="clay-nav p-1.5 flex items-center justify-between gap-1">
        {NAV_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChangeTab(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex-1 flex flex-col items-center justify-center py-1.5 rounded-full cursor-pointer transition-all duration-300 ease-glass active:scale-95 ${
                isActive
                  ? 'text-blue-700 dark:text-blue-200 bg-white/80 dark:bg-white/10 shadow-clay-sm font-bold'
                  : 'text-slate-500 dark:text-slate-400 hover:text-blue-700 dark:hover:text-blue-300'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.4px]' : 'stroke-2'}`} />
              <span className="text-[10px] mt-0.5 font-semibold tracking-tight">{t.nav.tabs[tab.id]}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

interface SideNavProps extends BottomNavProps {
  onOpenAddWord?: () => void;
  onOpenSettings?: () => void;
}

/** Desktop navigation rail, rendered by `MobileContainer` from `lg` up. */
export const SideNav: React.FC<SideNavProps> = ({
  activeTab,
  onChangeTab,
  onOpenAddWord,
  onOpenSettings,
}) => {
  const t = useT();
  return (
    <nav
      aria-label={t.nav.mainNav}
      className="w-60 xl:w-64 h-full flex flex-col gap-1 p-4 border-r border-white/50 dark:border-white/10 bg-white/25 dark:bg-black/10"
    >
      <div className="flex items-center gap-2.5 px-2 pt-1 pb-5">
        {/* The mascot is the brand mark. */}
        <Mascot mood="icon" size={40} interactive={false} animated={false} alt={SITE_NAME} className="shrink-0" />
        <span className="font-display font-bold text-lg text-slate-900 dark:text-slate-100">{SITE_NAME}</span>
      </div>

      {NAV_TABS.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChangeTab(tab.id)}
            aria-current={isActive ? 'page' : undefined}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-2xl text-sm cursor-pointer transition-all duration-300 ease-glass ${
              isActive
                ? 'bg-white/80 dark:bg-white/10 text-blue-700 dark:text-blue-200 font-bold shadow-clay-sm'
                : 'text-slate-600 dark:text-slate-300 font-semibold hover:bg-white/50 dark:hover:bg-white/5'
            }`}
          >
            <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.4px]' : 'stroke-2'}`} />
            {t.nav.tabs[tab.id]}
          </button>
        );
      })}

      <div className="mt-auto flex flex-col gap-2">
        {onOpenAddWord && (
          <button
            type="button"
            onClick={onOpenAddWord}
            className="clay-btn flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm px-4 py-3"
          >
            <Plus className="w-4 h-4" />
            {t.nav.addWord}
          </button>
        )}
        {onOpenSettings && (
          <button
            type="button"
            onClick={onOpenSettings}
            className="flex items-center gap-3 px-3 py-2.5 rounded-2xl text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-white/50 dark:hover:bg-white/5 cursor-pointer transition-colors"
          >
            <Settings className="w-5 h-5" />
            {t.nav.settings}
          </button>
        )}
        {/* Support and social links, always one click away on desktop. */}
        <div className="pt-3 mt-1 border-t border-white/50 dark:border-white/10">
          <p className="px-3 pb-1 text-[11px] font-bold text-slate-500 dark:text-slate-400">{t.nav.support}</p>
          <ContactIconRow className="px-1.5" />
        </div>
      </div>
    </nav>
  );
};
