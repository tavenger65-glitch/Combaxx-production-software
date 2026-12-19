import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/plus-jakarta-sans';
import './globals.css';
import { Workspace } from '@/components/workspace';
export const metadata: Metadata = {
  title: 'COMBAXX | Factory OS', description: 'Department-level production tracking for COMBAXX.',
  applicationName: 'COMBAXX Factory OS', manifest: '/manifest.webmanifest',
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#17191b' };
export default function RootLayout({children}: Readonly<{children:React.ReactNode}>) {
  return <html lang="en"><body><Workspace>{children}</Workspace></body></html>;
}
