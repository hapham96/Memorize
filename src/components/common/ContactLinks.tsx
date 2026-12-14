'use client';

import React from 'react';
import { Mail, Phone } from 'lucide-react';
import {
  SITE_NAME,
  SOCIAL_LINKS,
  SUPPORT_EMAIL,
  SUPPORT_PHONE,
  SUPPORT_PHONE_TEL,
} from '@/lib/site';
import { useT } from '@/i18n';

/* Brand marks are drawn inline: lucide ships no TikTok glyph and is retiring
   its brand icons. */
const FacebookIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
    <path d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.69 4.53-4.69 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.96.93-1.96 1.89v2.25h3.33l-.53 3.49h-2.8V24C19.61 23.1 24 18.1 24 12.07z" />
  </svg>
);

const TikTokIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.3 0 .59.04.86.13V9.4a6.84 6.84 0 0 0-.86-.05A6.33 6.33 0 0 0 3.15 15.7a6.34 6.34 0 0 0 10.86 4.43 6.3 6.3 0 0 0 1.82-4.43V8.73a8.16 8.16 0 0 0 4.77 1.52V6.79a4.85 4.85 0 0 1-1.01-.1z" />
  </svg>
);

const SOCIALS = [
  { href: SOCIAL_LINKS.facebook, network: 'Facebook', Icon: FacebookIcon },
  { href: SOCIAL_LINKS.tiktok, network: 'TikTok', Icon: TikTokIcon },
];

/** The social links with their accessible names in the active language. */
function useSocials() {
  const t = useT();
  return SOCIALS.map((social) => ({
    ...social,
    label: t.common.contact.onSocial(SITE_NAME, social.network),
  }));
}

/** Round icon buttons linking to the brand's social pages. */
export const SocialLinks: React.FC<{ className?: string }> = ({ className = '' }) => {
  const socials = useSocials();
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      {socials.map(({ href, label, Icon }) => (
        <a
          key={href}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={label}
          title={label}
          className="w-10 h-10 rounded-full flex items-center justify-center bg-white/70 dark:bg-white/10 border border-white/70 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:text-blue-700 dark:hover:text-blue-300 hover:bg-white dark:hover:bg-white/20 shadow-clay-sm transition-colors"
        >
          <Icon className="w-[18px] h-[18px]" />
        </a>
      ))}
    </div>
  );
};

/** Email and phone links for reaching support. */
export const SupportContacts: React.FC<{ className?: string }> = ({ className = '' }) => {
  const t = useT();
  return (
    <div className={`flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-semibold ${className}`}>
      <a
        href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(t.common.contact.supportSubject(SITE_NAME))}`}
        className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-200 hover:text-blue-700 dark:hover:text-blue-300 break-all"
      >
        <Mail className="w-4 h-4 shrink-0" />
        {SUPPORT_EMAIL}
      </a>
      <a
        href={`tel:${SUPPORT_PHONE_TEL}`}
        className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-200 hover:text-blue-700 dark:hover:text-blue-300"
      >
        <Phone className="w-4 h-4 shrink-0" />
        {SUPPORT_PHONE}
      </a>
    </div>
  );
};

/**
 * Every contact as one row of small round icons — for tight spots like the
 * desktop side rail. The full address and number sit in each tooltip.
 */
export const ContactIconRow: React.FC<{ className?: string }> = ({ className = '' }) => {
  const t = useT();
  const socials = useSocials();
  const items = [
    {
      href: `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(t.common.contact.supportSubject(SITE_NAME))}`,
      label: t.common.contact.supportEmail(SUPPORT_EMAIL),
      icon: <Mail className="w-4 h-4" />,
      external: false,
    },
    {
      href: `tel:${SUPPORT_PHONE_TEL}`,
      label: t.common.contact.supportCall(SUPPORT_PHONE),
      icon: <Phone className="w-4 h-4" />,
      external: false,
    },
    ...socials.map(({ href, label, Icon }) => ({
      href,
      label,
      icon: <Icon className="w-4 h-4" />,
      external: true,
    })),
  ];
  return (
    <div className={`flex items-center gap-1.5 ${className}`}>
      {items.map((item) => (
        <a
          key={item.href}
          href={item.href}
          aria-label={item.label}
          title={item.label}
          {...(item.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          className="w-8 h-8 rounded-full flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-blue-700 dark:hover:text-blue-300 hover:bg-white/60 dark:hover:bg-white/10 transition-colors"
        >
          {item.icon}
        </a>
      ))}
    </div>
  );
};
