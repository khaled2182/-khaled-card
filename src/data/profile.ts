export type Language = 'ar' | 'en';

export interface SocialChannel {
  id: 'whatsapp' | 'gmail' | 'instagram' | 'tiktok';
  labelAr: string;
  labelEn: string;
  handle: string;
  displayValue: string;
  href: string;
  actionAr: string;
  actionEn: string;
  accentHex: string;
}

export const CARD_PROFILE = {
  fullName: 'Khaled Hani Ali',
  subtitleAr: 'بطاقة تعريف شخصية إلكترونية · تواصل فوري ومباشر',
  subtitleEn: 'Digital Personal Card · Direct & Instant Connect',
  defaultPortrait: '/assets/aistudio/WhatsApp_Image_2026-11-29_at_3.32.40_PM_227da0da.jpeg',
  phoneRaw: '01062007749',
  phoneInternational: '+201062007749',
  email: 'khaledgafer5@gmail.com',
  instagramUrl: 'https://www.instagram.com/khaledhani2000?knvt=OHJmcDMxNHZrMWx3',
  instagramHandle: '@khaledhani2000',
  tiktokUrl: 'https://www.tiktok.com/@k_h_a2182',
  tiktokHandle: '@k_h_a2182',
};

export const SOCIAL_CHANNELS: SocialChannel[] = [
  {
    id: 'whatsapp',
    labelAr: 'واتساب',
    labelEn: 'WhatsApp',
    handle: '01062007749',
    displayValue: '01062007749',
    href: 'https://wa.me/201062007749',
    actionAr: 'مراسلة عبر واتساب',
    actionEn: 'Message on WhatsApp',
    accentHex: '#25D366',
  },
  {
    id: 'gmail',
    labelAr: 'جيميل',
    labelEn: 'Gmail',
    handle: 'khaledgafer5@gmail.com',
    displayValue: 'khaledgafer5@gmail.com',
    href: 'mailto:khaledgafer5@gmail.com',
    actionAr: 'إرسال بريد إلكتروني',
    actionEn: 'Send Email',
    accentHex: '#EA4335',
  },
  {
    id: 'instagram',
    labelAr: 'إنستجرام',
    labelEn: 'Instagram',
    handle: '@khaledhani2000',
    displayValue: 'instagram.com/khaledhani2000',
    href: 'https://www.instagram.com/khaledhani2000?knvt=OHJmcDMxNHZrMWx3',
    actionAr: 'زيارة الحساب',
    actionEn: 'Open Profile',
    accentHex: '#E1306C',
  },
  {
    id: 'tiktok',
    labelAr: 'تيك توك',
    labelEn: 'TikTok',
    handle: '@k_h_a2182',
    displayValue: 'tiktok.com/@k_h_a2182',
    href: 'https://www.tiktok.com/@k_h_a2182',
    actionAr: 'زيارة حساب تيك توك',
    actionEn: 'Open TikTok',
    accentHex: '#000000',
  },
];

export function buildVCardPayload(): string {
  return [
    'BEGIN:VCARD',
    'VERSION:3.0',
    'N:Ali;Khaled;Hani;;',
    `FN:${CARD_PROFILE.fullName}`,
    `TEL;TYPE=CELL,VOICE:${CARD_PROFILE.phoneInternational}`,
    `EMAIL;TYPE=INTERNET,PREF:${CARD_PROFILE.email}`,
    `URL:${CARD_PROFILE.instagramUrl}`,
    `URL:${CARD_PROFILE.tiktokUrl}`,
    'NOTE:Digital Personal Card - Khaled Hani Ali',
    'END:VCARD',
  ].join('\r\n');
}

export function downloadVCard(): void {
  const vcfContent = buildVCardPayload();
  const blob = new Blob([vcfContent], { type: 'text/vcard;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'Khaled-Hani-Ali.vcf';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
