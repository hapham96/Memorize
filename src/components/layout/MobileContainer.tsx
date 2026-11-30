'use client';

import React from 'react';

interface MobileContainerProps {
  children: React.ReactNode;
  /**
   * Desktop navigation rail. Shown from `lg` up, to the left of the content
   * column; below that the screen relies on the floating bottom tab bar.
   */
  sidebar?: React.ReactNode;
}

/**
 * The app frame. A fixed scenic backdrop (`.glass-scene`) sits behind one
 * frosted pane (`.glass-shell`); everything inside is `.glass-scope`, which
 * turns the opaque surfaces in the markup into stacked glass (globals.css).
 *
 * - Phone: the pane fills the screen edge to edge.
 * - Tablet: a rounded floating pane with the scene showing around it.
 * - Desktop: a wide pane, with the sidebar when one is given.
 */
export const MobileContainer: React.FC<MobileContainerProps> = ({ children, sidebar }) => {
  return (
    <div className="glass-scene h-[100dvh] overflow-hidden flex justify-center items-center font-sans antialiased text-slate-900 dark:text-slate-100 selection:bg-blue-400 selection:text-slate-950 transition-colors duration-300 p-0 sm:p-4 md:p-6 lg:p-8">
      <div
        className={`glass-shell glass-scope w-full h-full sm:rounded-[32px] sm:border border-white/60 dark:border-white/10 shadow-glass-lg relative overflow-hidden transition-all duration-300 flex ${
          sidebar
            ? 'max-w-full sm:max-w-2xl md:max-w-3xl lg:max-w-6xl xl:max-w-7xl'
            : 'max-w-full sm:max-w-xl md:max-w-3xl lg:max-w-4xl xl:max-w-5xl'
        }`}
      >
        {sidebar && <div className="hidden lg:flex shrink-0">{sidebar}</div>}
        <div className="flex-1 min-w-0 flex flex-col relative">{children}</div>
      </div>
    </div>
  );
};
