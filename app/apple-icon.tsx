import { ImageResponse } from 'next/og';
import { LogoMark } from '@/components/logo';

// The home-screen icon. iOS rounds the corners itself, so the square is full.
export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

export default function AppleIcon() {
  return new ImageResponse(<LogoMark size={180} radius={0} />, size);
}
