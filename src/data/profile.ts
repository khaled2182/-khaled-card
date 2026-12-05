export type Language = 'ar' | 'en';

export interface SocialChannel {
  id: 'whatsapp' | 'gmail' | 'instagram' | 'tiktok' | 'telegram' | 'snapchat';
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
  telegramRaw: '01099897764',
  telegramInternational: '+201099897764',
  telegramUrl: 'https://t.me/+201099897764',
  snapchatUrl: 'https://www.snapchat.com/add/wordsart?share_id=4Dd7UXQnyAs&locale=en-US',
  snapchatHandle: 'wordsart',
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
  {
    id: 'telegram',
    labelAr: 'تليجرام',
    labelEn: 'Telegram',
    handle: '01099897764',
    displayValue: '01099897764',
    href: 'https://t.me/+201099897764',
    actionAr: 'مراسلة عبر تليجرام',
    actionEn: 'Message on Telegram',
    accentHex: '#229ED9',
  },
  {
    id: 'snapchat',
    labelAr: 'سناب شات',
    labelEn: 'Snapchat',
    handle: 'wordsart',
    displayValue: 'snapchat.com/add/wordsart',
    href: 'https://www.snapchat.com/add/wordsart?share_id=4Dd7UXQnyAs&locale=en-US',
    actionAr: 'إضافة على سناب شات',
    actionEn: 'Add on Snapchat',
    accentHex: '#FFFC00',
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
    `URL:${CARD_PROFILE.telegramUrl}`,
    `URL:${CARD_PROFILE.snapchatUrl}`,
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
