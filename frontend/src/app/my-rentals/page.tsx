'use client';
import { useState, useEffect } from 'react';
import Header from '@/components/Header';
import { Rental } from '@/types';
import { getMockRentalsForAddress } from '@/lib/mockData';
import { useWallet } from '@/context/WalletContext';

type Tab = 'active' | 'history';

const STATUS_CONFIG = {
  Active: {
    label: 'Aktif',
    color: 'text-emerald-400',
    bg: 'bg-emerald-400/10 border-emerald-400/30',
    dot: 'bg-emerald-400',
  },
  ReturnRequested: {
    label: 'İade Talep Edildi',
    color: 'text-yellow-400',
    bg: 'bg-yellow-400/10 border-yellow-400/30',
    dot: 'bg-yellow-400',
  },
  Completed: {
    label: 'Tamamlandı',
    color: 'text-gray-400',
    bg: 'bg-gray-400/10 border-gray-400/30',
    dot: 'bg-gray-400',
  },
};

export default function MyRentalsPage() {
  const { address, connect } = useWallet();
  const [rentals, setRentals] = useState<Rental[]>([]);
  const [tab, setTab] = useState<Tab>('active');
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState<number | null>(null);

  useEffect(() => {
    if (!address) return;
    setLoading(true);
    setTimeout(() => {
      setRentals(getMockRentalsForAddress(address));
      setLoading(false);
    }, 600);
  }, [address]);

  const activeRentals = rentals.filter((r) => r.status === 'Active' || r.status === 'ReturnRequested');
  const historyRentals = rentals.filter((r) => r.status === 'Completed');

  const handleRequestReturn = async (rentalId: number) => {
    setActionLoading(rentalId);
    await new Promise((r) => setTimeout(r, 1200));
    setRentals((prev) =>
      prev.map((r) =>
        r.id === rentalId ? { ...r, status: 'ReturnRequested' as const } : r,
      ),
    );
    setActionLoading(null);
  };

  const displayedRentals = tab === 'active' ? activeRentals : historyRentals;

  if (!address) {
    return (
      <div className="min-h-screen bg-brand-dark bg-grid">
        <Header />
        <div className="max-w-2xl mx-auto px-4 py-32 text-center">
          <div className="text-7xl mb-6">🔐</div>
          <h2 className="text-3xl font-black text-white mb-4">Giriş Gerekli</h2>
          <p className="text-gray-400 text-lg mb-8">
            Kiralamalarınızı görmek için Freighter cüzdanınızı bağlayın.
          </p>
          <button onClick={connect} className="btn-primary text-base px-8 py-3">
            Cüzdan Bağla
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-brand-dark bg-grid">
      <Header />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-black text-white mb-2">Kiralamalarım</h1>
          <p className="text-gray-400 font-mono text-sm">
            {address.slice(0, 6)}...{address.slice(-6)}
          </p>
        </div>

        {/* Demo uyarısı */}
        <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4 mb-6 text-sm text-blue-300">
          ℹ️ Demo modu: Örnek kiralama verileri gösteriliyor. Gerçek kiralama için kontratı deploy edin.
        </div>

        {/* Özet kartları */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: 'Aktif', count: activeRentals.filter((r) => r.status === 'Active').length, color: 'text-emerald-400' },
            { label: 'İade Bekliyor', count: activeRentals.filter((r) => r.status === 'ReturnRequested').length, color: 'text-yellow-400' },
            { label: 'Tamamlanan', count: historyRentals.length, color: 'text-gray-400' },
          ].map((item) => (
            <div key={item.label} className="card p-4 text-center">
              <div className={`text-2xl font-black ${item.color}`}>{item.count}</div>
              <div className="text-gray-400 text-xs mt-1">{item.label}</div>
            </div>
          ))}
        </div>

        {/* Sekmeler */}
        <div className="flex gap-1 bg-brand-card rounded-xl p-1 mb-6 border border-brand-border w-fit">
          {([
            { key: 'active', label: `Aktif (${activeRentals.length})` },
            { key: 'history', label: `Geçmiş (${historyRentals.length})` },
          ] as { key: Tab; label: string }[]).map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`px-5 py-2 rounded-lg text-sm font-medium transition-all ${
                tab === key
                  ? 'bg-cyan-400 text-brand-dark font-bold'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Kiralama listesi */}
        {loading ? (
          <div className="space-y-4">
            {[1, 2].map((i) => (
              <div key={i} className="card p-6 animate-pulse">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-brand-border rounded-xl" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-brand-border rounded w-1/3" />
                    <div className="h-3 bg-brand-border rounded w-1/4" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : displayedRentals.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">{tab === 'active' ? '📭' : '📦'}</div>
            <h3 className="text-white font-bold text-xl mb-2">
              {tab === 'active' ? 'Aktif kiralama yok' : 'Kiralama geçmişi boş'}
            </h3>
            <p className="text-gray-400 mb-6">
              {tab === 'active'
                ? 'Yeni bir ekipman kiralamaak için kataloğa göz at'
                : 'Tamamlanan kiralamalarınız burada görünecek'}
            </p>
            {tab === 'active' && (
              <a href="/equipment" className="btn-primary px-6 py-2.5 text-sm">
                Ekipman Kirala
              </a>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {displayedRentals.map((rental) => {
              const config = STATUS_CONFIG[rental.status];
              return (
                <div key={rental.id} className="card p-6">
                  <div className="flex items-start gap-4">
                    <div className="w-16 h-16 bg-[#080820] rounded-xl flex items-center justify-center text-3xl flex-shrink-0 border border-brand-border">
                      {rental.equipmentImage}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4 mb-2">
                        <h3 className="font-bold text-white text-lg truncate">
                          {rental.equipmentName}
                        </h3>
                        <span className={`flex-shrink-0 flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full border ${config.bg} ${config.color}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${config.dot} ${rental.status === 'Active' ? 'animate-pulse' : ''}`} />
                          {config.label}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-3">
                        {[
                          { label: 'Süre', value: `${rental.days} gün` },
                          { label: 'Kira Bedeli', value: `${rental.totalPaid} XLM` },
                          { label: 'Depozito', value: `${rental.depositPaid} XLM` },
                          { label: 'Kiralama #', value: `#${rental.id}` },
                        ].map((item) => (
                          <div key={item.label}>
                            <p className="text-xs text-gray-500">{item.label}</p>
                            <p className="text-sm font-semibold text-gray-200">{item.value}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {rental.status === 'Active' && (
                    <div className="mt-4 pt-4 border-t border-brand-border flex items-center justify-between">
                      <p className="text-xs text-gray-500">
                        Ekipmanı iade etmeye hazır mısın?
                      </p>
                      <button
                        onClick={() => handleRequestReturn(rental.id)}
                        disabled={actionLoading === rental.id}
                        className="btn-secondary text-sm px-4 py-2"
                      >
                        {actionLoading === rental.id ? (
                          <span className="flex items-center gap-2">
                            <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                            </svg>
                            İşleniyor...
                          </span>
                        ) : (
                          'İade Talebi Oluştur'
                        )}
                      </button>
                    </div>
                  )}

                  {rental.status === 'ReturnRequested' && (
                    <div className="mt-4 pt-4 border-t border-brand-border">
                      <div className="bg-yellow-400/10 border border-yellow-400/20 rounded-lg p-3 text-xs text-yellow-300">
                        ⏳ İade talebiniz iletildi. Ekipman sahibi onayladığında{' '}
                        <strong>{rental.depositPaid} XLM</strong> depozitonuz otomatik
                        iade edilecektir.
                      </div>
                    </div>
                  )}

                  {rental.status === 'Completed' && (
                    <div className="mt-4 pt-4 border-t border-brand-border">
                      <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-lg p-3 text-xs text-emerald-400">
                        ✅ Kiralama tamamlandı.{' '}
                        <strong>{rental.depositPaid} XLM</strong> depozito iade edildi.
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
