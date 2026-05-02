'use client';
import { useState } from 'react';
import { Equipment } from '@/types';
import { useWallet } from '@/context/WalletContext';

interface Props {
  equipment: Equipment;
  onClose: () => void;
  onConfirm: (days: number) => Promise<void>;
}

export default function RentalModal({ equipment, onClose, onConfirm }: Props) {
  const { address, connect } = useWallet();
  const [days, setDays] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const totalCost = equipment.dailyRate * days;
  const totalPayment = totalCost + equipment.deposit;

  const handleConfirm = async () => {
    if (!address) {
      await connect();
      return;
    }
    setLoading(true);
    setError('');
    try {
      await onConfirm(days);
      onClose();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'İşlem başarısız oldu');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="w-full max-w-md card p-6 animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Başlık */}
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center gap-3">
            <span className="text-4xl">{equipment.image}</span>
            <div>
              <h2 className="font-bold text-white text-lg">{equipment.name}</h2>
              <p className="text-gray-400 text-sm">{equipment.category}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-white p-1 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Gün seçici */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Kiralama Süresi: <span className="text-cyan-400 font-bold">{days} gün</span>
          </label>
          <input
            type="range"
            min={1}
            max={30}
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
            className="w-full h-2 bg-brand-border rounded-lg appearance-none cursor-pointer accent-cyan-400"
          />
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>1 gün</span>
            <span>30 gün</span>
          </div>
        </div>

        {/* Maliyet dökümü */}
        <div className="bg-[#080820] rounded-xl p-4 mb-6 border border-brand-border space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-400">Günlük Ücret</span>
            <span className="text-white">{equipment.dailyRate} XLM × {days} gün</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-400">Kira Bedeli</span>
            <span className="text-white">{totalCost} XLM</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-400">Depozito (iade edilir)</span>
            <span className="text-yellow-400">{equipment.deposit} XLM</span>
          </div>
          <div className="border-t border-brand-border pt-2 flex justify-between font-bold">
            <span className="text-gray-300">Toplam Ödeme</span>
            <span className="text-cyan-400 text-lg">{totalPayment} XLM</span>
          </div>
        </div>

        {/* Bilgi notu */}
        <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-3 mb-4 text-xs text-blue-300">
          💡 Depozito, ekipmanı iade ettiğinizde otomatik olarak cüzdanınıza geri gönderilir.
          Tüm işlemler Stellar blockchain üzerinde şeffaf şekilde gerçekleşir.
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3 mb-4 text-xs text-red-400">
            ❌ {error}
          </div>
        )}

        {/* Onay butonu */}
        <button
          onClick={handleConfirm}
          disabled={loading}
          className="w-full btn-primary py-3 text-base"
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              İşlem Yapılıyor...
            </span>
          ) : address ? (
            `${totalPayment} XLM Öde ve Kirala`
          ) : (
            'Cüzdan Bağla'
          )}
        </button>
      </div>
    </div>
  );
}
