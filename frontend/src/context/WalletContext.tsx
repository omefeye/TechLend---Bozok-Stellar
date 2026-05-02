'use client';
import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface WalletContextType {
  address: string | null;
  isConnecting: boolean;
  connect: () => Promise<void>;
  disconnect: () => void;
  signTransaction: (xdr: string) => Promise<string>;
}

const WalletContext = createContext<WalletContextType>({
  address: null,
  isConnecting: false,
  connect: async () => {},
  disconnect: () => {},
  signTransaction: async (xdr) => xdr,
});

export function WalletProvider({ children }: { children: ReactNode }) {
  const [address, setAddress] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);

  useEffect(() => {
    const checkConnection = async () => {
      try {
        const { isConnected, getAddress } = await import('@stellar/freighter-api');
        const connected = await isConnected();
        if (connected.isConnected) {
          const result = await getAddress();
          if (result.address) setAddress(result.address);
        }
      } catch {
        // Freighter yüklü değil
      }
    };
    checkConnection();
  }, []);

  const connect = async () => {
    setIsConnecting(true);
    try {
      const { requestAccess } = await import('@stellar/freighter-api');
      const result = await requestAccess();
      if (result.address) setAddress(result.address);
    } catch (e) {
      console.error('Cüzdan bağlantısı başarısız:', e);
    } finally {
      setIsConnecting(false);
    }
  };

  const disconnect = () => setAddress(null);

  const signTransaction = async (xdr: string): Promise<string> => {
    const { signTransaction: freighterSign } = await import('@stellar/freighter-api');
    const result = await freighterSign(xdr, {
      networkPassphrase: process.env.NEXT_PUBLIC_STELLAR_NETWORK === 'mainnet'
        ? 'Public Global Stellar Network ; September 2015'
        : 'Test SDF Network ; September 2015',
    });
    if ('error' in result) throw new Error(result.error as string);
    return result.signedTxXdr;
  };

  return (
    <WalletContext.Provider value={{ address, isConnecting, connect, disconnect, signTransaction }}>
      {children}
    </WalletContext.Provider>
  );
}

export const useWallet = () => useContext(WalletContext);
