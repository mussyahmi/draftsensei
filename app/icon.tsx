import { ImageResponse } from 'next/og';
import { LogoMark } from '@/components/logo';

// The browser tab icon: the logo mark, drawn by the same component as the
// top bar's.
export const size = { width: 32, height: 32 };
export const contentType = 'image/png';

export default function Icon() {
  return new ImageResponse(<LogoMark size={32} />, size);
}
