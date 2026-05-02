import type { Metadata } from 'next';
import './globals.css';
import { WalletProvider } from '@/context/WalletContext';

export const metadata: Metadata = {
  title: 'TechLend — Merkeziyetsiz Ekipman Kiralama',
  description:
    'Stellar blockchain üzerinde öğrenciler için güvenli, şeffaf ve merkeziyetsiz teknoloji ekipmanı kiralama platformu.',
  keywords: 'stellar, blockchain, ekipman kiralama, öğrenci, soroban, defi',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr">
      <body>
        <WalletProvider>{children}</WalletProvider>
      </body>
    </html>
  );
}
