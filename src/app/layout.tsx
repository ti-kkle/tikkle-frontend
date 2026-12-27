import type {Metadata, Viewport} from 'next';
import './globals.css';
export const metadata: Metadata = {title: 'tikkle — Mandalart', applicationName: 'tikkle', description: 'tikkle에서 올해의 목표를 만다라트로 계획하고 기록하세요.'};
export const viewport: Viewport = {width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#f9f9f9'};
export default function RootLayout({children}: Readonly<{children: React.ReactNode}>) {
  return <html lang="ko" suppressHydrationWarning><body>{children}</body></html>;
}
