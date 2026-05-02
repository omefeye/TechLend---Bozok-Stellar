'use client';
import { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import Header from '@/components/Header';
import EquipmentCard from '@/components/EquipmentCard';
import RentalModal from '@/components/RentalModal';
import { Equipment, Category } from '@/types';
import { MOCK_EQUIPMENT } from '@/lib/mockData';
import { useWallet } from '@/context/WalletContext';
import { sendPayment, DEMO_ESCROW_ADDRESS } from '@/lib/stellar';

const CATEGORIES: Category[] = [
  'Tümü',
  'Bilgisayar',
  'Elektronik',
  'Laboratuvar',
  'Fotoğraf',
  'Oyun',
  'Ağ',
];

type SortOption = 'name' | 'price-asc' | 'price-desc' | 'available';

export default function EquipmentPage() {
  const searchParams = useSearchParams();
  const { address, signTransaction } = useWallet();

  const [selectedCategory, setSelectedCategory] = useState<Category>('Tümü');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<SortOption>('available');
  const [selectedEquipment, setSelectedEquipment] = useState<Equipment | null>(null);
  const [txStatus, setTxStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [txMessage, setTxMessage] = useState('');
  const [txHash, setTxHash] = useState('');
  // Kiralanmış ekipman id'lerini yerel olarak takip et
  const [rentedIds, setRentedIds] = useState<Set<number>>(new Set());

  useEffect(() => {
    const cat = searchParams.get('category') as Category;
    if (cat && CATEGORIES.includes(cat)) {
      setSelectedCategory(cat);
    }
  }, [searchParams]);

  const filteredEquipment = useMemo(() => {
    let items = MOCK_EQUIPMENT.map((e) =>
      rentedIds.has(e.id) ? { ...e, isAvailable: false } : e,
    );

    if (selectedCategory !== 'Tümü') {
      items = items.filter((e) => e.category === selectedCategory);
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      items = items.filter(
        (e) =>
          e.name.toLowerCase().includes(q) ||
          e.description.toLowerCase().includes(q) ||
          e.category.toLowerCase().includes(q),
      );
    }

    switch (sort) {
      case 'name':
        items.sort((a, b) => a.name.localeCompare(b.name, 'tr'));
        break;
      case 'price-asc':
        items.sort((a, b) => a.dailyRate - b.dailyRate);
        break;
      case 'price-desc':
        items.sort((a, b) => b.dailyRate - a.dailyRate);
        break;
      case 'available':
        items.sort((a, b) =>
          a.isAvailable === b.isAvailable ? 0 : a.isAvailable ? -1 : 1,
        );
        break;
    }

    return items;
  }, [selectedCategory, search, sort, rentedIds]);

  const handleRent = (equipment: Equipment) => {
    setSelectedEquipment(equipment);
  };

  const handleConfirmRental = async (days: number) => {
    if (!selectedEquipment || !address) return;

    const totalPayment = selectedEquipment.dailyRate * days + selectedEquipment.deposit;
    const contractId = process.env.NEXT_PUBLIC_CONTRACT_ID;

    let hash = '';

    if (!contractId) {
      // Kontrat deploy edilmemiş → gerçek XLM ödemesini Stellar testnet'e gönder
      const memo = `TL:${selectedEquipment.id}:${days}d`;
      const result = await sendPayment({
        sourceAddress: address,
        destinationAddress: DEMO_ESCROW_ADDRESS,
        amountXlm: totalPayment,
        memo,
        signTransaction,
      });
      hash = result.hash;
    } else {
      // Soroban kontrat çağrısı
      const { rentEquipment } = await import('@/lib/contract');
      await rentEquipment(
        { sourceAccount: address, signTransaction },
        selectedEquipment.id,
        days,
      );
    }

    // Ekipmanı kiralandı olarak işaretle
    setRentedIds((prev) => new Set([...prev, selectedEquipment.id]));
    setTxHash(hash);
    setTxStatus('success');
    setTxMessage(
      `${selectedEquipment.name} — ${days} gün — ${totalPayment} XLM ödendi`,
    );
    setSelectedEquipment(null);
  };

  const availableCount = MOCK_EQUIPMENT.filter(
    (e) => e.isAvailable && !rentedIds.has(e.id),
  ).length;

  return (
    <div className="min-h-screen bg-brand-dark bg-grid">
      <Header />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Sayfa başlığı */}
        <div className="mb-8">
          <h1 className="text-3xl font-black text-white mb-2">Ekipman Kataloğu</h1>
          <p className="text-gray-400">
            {availableCount} ekipman müsait ·{' '}
            <span className="text-cyan-400">{MOCK_EQUIPMENT.length} toplam</span>
          </p>
        </div>

        {/* İşlem bildirimi */}
        {txStatus !== 'idle' && (
          <div
            className={`mb-6 p-4 rounded-xl border text-sm ${
              txStatus === 'success'
                ? 'bg-emerald-500/10 border-emerald-500/30'
                : 'bg-red-500/10 border-red-500/30'
            }`}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p
                  className={`font-semibold mb-1 ${
                    txStatus === 'success' ? 'text-emerald-400' : 'text-red-400'
                  }`}
                >
                  {txStatus === 'success' ? '✅' : '❌'} {txMessage}
                </p>
                {txHash && (
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-gray-500">TX:</span>
                    <a
                      href={`https://stellar.expert/explorer/testnet/tx/${txHash}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono text-xs text-cyan-400 hover:text-cyan-300 transition-colors"
                      title={txHash}
                    >
                      {txHash.slice(0, 10)}...{txHash.slice(-10)} ↗
                    </a>
                  </div>
                )}
              </div>
              <button
                onClick={() => { setTxStatus('idle'); setTxHash(''); }}
                className="flex-shrink-0 text-gray-500 hover:text-white transition-colors"
              >
                ✕
              </button>
            </div>
          </div>
        )}

        {/* Arama ve filtreler */}
        <div className="flex flex-col lg:flex-row gap-4 mb-8">
          <div className="flex-1 relative">
            <svg
              className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <input
              type="text"
              placeholder="Ekipman ara..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-brand-card border border-brand-border rounded-xl pl-10 pr-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500/50 transition-colors"
            />
          </div>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortOption)}
            className="bg-brand-card border border-brand-border rounded-xl px-4 py-3 text-gray-300 focus:outline-none focus:border-cyan-500/50 cursor-pointer"
          >
            <option value="available">Müsait Önce</option>
            <option value="price-asc">Fiyat: Düşük → Yüksek</option>
            <option value="price-desc">Fiyat: Yüksek → Düşük</option>
            <option value="name">İsme Göre</option>
          </select>
        </div>

        {/* Kategori filtreleri */}
        <div className="flex gap-2 flex-wrap mb-8">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                selectedCategory === cat
                  ? 'bg-cyan-400 text-brand-dark font-bold'
                  : 'bg-brand-card border border-brand-border text-gray-400 hover:border-cyan-400/40 hover:text-white'
              }`}
            >
              {cat}
              {cat !== 'Tümü' && (
                <span className="ml-1.5 opacity-60 text-xs">
                  ({MOCK_EQUIPMENT.filter((e) => e.category === cat).length})
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Ekipman grid */}
        {filteredEquipment.length === 0 ? (
          <div className="text-center py-24">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-white font-bold text-xl mb-2">Sonuç bulunamadı</h3>
            <p className="text-gray-400">Arama kriterlerini değiştirmeyi deneyin</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredEquipment.map((equipment) => (
              <EquipmentCard
                key={equipment.id}
                equipment={equipment}
                onRent={handleRent}
              />
            ))}
          </div>
        )}
      </div>

      {/* Kiralama modalı */}
      {selectedEquipment && (
        <RentalModal
          equipment={selectedEquipment}
          onClose={() => setSelectedEquipment(null)}
          onConfirm={handleConfirmRental}
        />
      )}
    </div>
  );
}
