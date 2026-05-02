'use client';
import { useState } from 'react';
import { useWallet } from '@/context/WalletContext';
import { truncateAddress } from '@/lib/stellar';

export default function WalletButton() {
  const { address, isConnecting, connect, disconnect } = useWallet();
  const [showMenu, setShowMenu] = useState(false);

  if (address) {
    return (
      <div className="relative">
        <button
          onClick={() => setShowMenu(!showMenu)}
          className="flex items-center gap-2 bg-brand-card border border-brand-border rounded-lg px-4 py-2 text-sm font-mono text-cyan-300 hover:border-cyan-500/50 transition-all"
        >
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          {truncateAddress(address)}
          <svg
            className={`w-4 h-4 transition-transform ${showMenu ? 'rotate-180' : ''}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        {showMenu && (
          <div className="absolute right-0 mt-2 w-56 card py-1 z-50">
            <div className="px-4 py-2 border-b border-brand-border">
              <p className="text-xs text-gray-400 mb-1">Bağlı Cüzdan</p>
              <p className="text-xs font-mono text-cyan-300 break-all">{address}</p>
            </div>
            <button
              onClick={() => {
                disconnect();
                setShowMenu(false);
              }}
              className="w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-red-400/10 transition-colors"
            >
              Bağlantıyı Kes
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <button
      onClick={connect}
      disabled={isConnecting}
      className="btn-primary text-sm"
    >
      {isConnecting ? (
        <span className="flex items-center gap-2">
          <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          Bağlanıyor...
        </span>
      ) : (
        'Cüzdan Bağla'
      )}
    </button>
  );
}
