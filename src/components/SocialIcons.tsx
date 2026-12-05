import React from 'react';

interface IconProps {
  className?: string;
}

export function WhatsAppIcon({ className = 'w-6 h-6' }: IconProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <circle cx="16" cy="16" r="15" fill="#25D366" />
      <path
        d="M23.02 18.89c-.38-.19-2.26-1.12-2.61-1.24-.35-.13-.61-.19-.86.19-.26.39-.99 1.24-1.21 1.5-.22.26-.45.29-.83.1-.38-.19-1.62-.6-3.09-1.91-1.14-1.02-1.91-2.28-2.14-2.66-.22-.39-.02-.6.17-.79.17-.17.38-.45.58-.67.19-.22.25-.39.38-.64.13-.26.06-.48-.03-.67-.1-.19-.86-2.08-1.18-2.85-.31-.75-.63-.65-.86-.66h-.73c-.26 0-.67.1-1.02.48-.35.39-1.34 1.31-1.34 3.2 0 1.89 1.38 3.71 1.57 3.97.19.26 2.71 4.14 6.57 5.8.92.4 1.63.63 2.19.81.92.29 1.76.25 2.42.15.74-.11 2.26-.92 2.58-1.82.32-.89.32-1.66.22-1.82-.09-.16-.35-.25-.73-.44Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

export function GmailIcon({ className = 'w-6 h-6' }: IconProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect x="2" y="5" width="28" height="22" rx="4" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="1" />
      <path d="M4.5 25V12.5L16 21L27.5 12.5V25H23V17.3L16 22.5L9 17.3V25H4.5Z" fill="#EA4335" />
      <path d="M4.5 9.2C4.5 7.43 6.5 6.4 7.92 7.45L16 13.4L24.08 7.45C25.5 6.4 27.5 7.43 27.5 9.2V12.5L16 21L4.5 12.5V9.2Z" fill="#EA4335" />
      <path d="M4.5 12.5V25H9V17.3L4.5 13.9V12.5Z" fill="#4285F4" />
      <path d="M27.5 12.5V25H23V17.3L27.5 13.9V12.5Z" fill="#34A853" />
      <path d="M23 17.3L27.5 13.9V9.2C27.5 7.43 25.5 6.4 24.08 7.45L23 8.25V17.3Z" fill="#FBBC05" />
      <path d="M9 17.3L4.5 13.9V9.2C4.5 7.43 6.5 6.4 7.92 7.45L9 8.25V17.3Z" fill="#C5221F" />
    </svg>
  );
}

export function InstagramIcon({ className = 'w-6 h-6' }: IconProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <radialGradient id="igGrad" cx="0.25" cy="1" r="1.15">
          <stop offset="0%" stopColor="#FEDA75" />
          <stop offset="28%" stopColor="#FA7E1E" />
          <stop offset="58%" stopColor="#D62976" />
          <stop offset="85%" stopColor="#962FBF" />
          <stop offset="100%" stopColor="#4F5BD5" />
        </radialGradient>
      </defs>
      <rect x="2" y="2" width="28" height="28" rx="8" fill="url(#igGrad)" />
      <rect
        x="7.5"
        y="7.5"
        width="17"
        height="17"
        rx="5"
        stroke="#FFFFFF"
        strokeWidth="2.1"
      />
      <circle cx="16" cy="16" r="4.1" stroke="#FFFFFF" strokeWidth="2.1" />
      <circle cx="21.4" cy="10.6" r="1.25" fill="#FFFFFF" />
    </svg>
  );
}

export function TikTokIcon({ className = 'w-6 h-6' }: IconProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect
        x="2"
        y="2"
        width="28"
        height="28"
        rx="8"
        fill="#0F0F12"
        stroke="#27272A"
        strokeWidth="1"
      />
      {/* Cyan offset */}
      <path
        d="M17.4 7.5v10.25a3.35 3.35 0 1 1-2.4-3.21v-2.48a5.8 5.8 0 1 0 4.85 5.71V12.5a7.3 7.3 0 0 0 4.35 1.42v-2.45a4.86 4.86 0 0 1-4.35-3.97H17.4Z"
        fill="#25F4EE"
        transform="translate(-0.7, -0.5)"
      />
      {/* Magenta offset */}
      <path
        d="M17.4 7.5v10.25a3.35 3.35 0 1 1-2.4-3.21v-2.48a5.8 5.8 0 1 0 4.85 5.71V12.5a7.3 7.3 0 0 0 4.35 1.42v-2.45a4.86 4.86 0 0 1-4.35-3.97H17.4Z"
        fill="#FE2C55"
        transform="translate(0.7, 0.5)"
      />
      {/* Crisp white core glyph */}
      <path
        d="M17.4 7.5v10.25a3.35 3.35 0 1 1-2.4-3.21v-2.48a5.8 5.8 0 1 0 4.85 5.71V12.5a7.3 7.3 0 0 0 4.35 1.42v-2.45a4.86 4.86 0 0 1-4.35-3.97H17.4Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

export function TelegramIcon({ className = 'w-6 h-6' }: IconProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <circle cx="16" cy="16" r="15" fill="#229ED9" />
      <path
        d="M23.15 9.65c.26-.11.54.1.48.38l-2.34 11.27c-.08.38-.52.54-.84.31l-3.44-2.55-1.73 1.67c-.19.18-.51.08-.56-.18l-.48-2.97 6.86-6.24c.16-.15-.03-.41-.22-.29l-8.46 5.34-2.89-.9c-.35-.11-.36-.6-.02-.73l13.74-5.11Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

export function SnapchatIcon({ className = 'w-6 h-6' }: IconProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect x="2" y="2" width="28" height="28" rx="8" fill="#FFFC00" />
      <path
        d="M16 6.8c-3.18 0-5.15 2.08-5.15 5.28 0 .74.12 1.67.22 2.34-.38.18-.85.17-1.29-.03-.29-.13-.64-.04-.79.24-.14.27-.04.6.22.76.54.34 1.15.63 1.73.8-.28 1.24-1.39 2.57-2.97 3.04-.35.11-.53.49-.4.83.1.25.33.42.6.44.82.06 1.51.31 2.04.67.25.17.34.48.27.77-.06.26.1.53.36.61.56.17 1.22.17 1.92.25.56.07 1.07.47 1.54.83.48.36 1.02.77 1.68.77s1.2-.41 1.68-.77c.47-.36.98-.76 1.54-.83.7-.08 1.36-.08 1.92-.25.26-.08.42-.35.36-.61-.07-.29.02-.6.27-.77.53-.36 1.22-.61 2.04-.67.27-.02.5-.19.6-.44.13-.34-.05-.72-.4-.83-1.58-.47-2.69-1.8-2.97-3.04.58-.17 1.19-.46 1.73-.8.26-.16.36-.49.22-.76-.15-.28-.5-.37-.79-.24-.44.2-.91.21-1.29.03.1-.67.22-1.6.22-2.34C21.15 8.88 19.18 6.8 16 6.8Z"
        fill="#FFFFFF"
        stroke="#111111"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SocialBrandIcon({
  id,
  className,
}: {
  id: 'whatsapp' | 'gmail' | 'instagram' | 'tiktok' | 'telegram' | 'snapchat';
  className?: string;
}) {
  switch (id) {
    case 'whatsapp':
      return <WhatsAppIcon className={className} />;
    case 'gmail':
      return <GmailIcon className={className} />;
    case 'instagram':
      return <InstagramIcon className={className} />;
    case 'tiktok':
      return <TikTokIcon className={className} />;
    case 'telegram':
      return <TelegramIcon className={className} />;
    case 'snapchat':
      return <SnapchatIcon className={className} />;
  }
}
