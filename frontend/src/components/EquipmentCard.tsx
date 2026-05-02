'use client';
import { Equipment } from '@/types';
import { useWallet } from '@/context/WalletContext';

interface Props {
  equipment: Equipment;
  onRent: (equipment: Equipment) => void;
}

export default function EquipmentCard({ equipment, onRent }: Props) {
  const { address } = useWallet();

  return (
    <div className="card overflow-hidden group cursor-default">
      {/* Emoji / Görsel alanı */}
      <div className="h-40 bg-gradient-to-br from-brand-card to-[#080820] flex items-center justify-center relative overflow-hidden border-b border-brand-border">
        <div className="text-7xl group-hover:scale-110 transition-transform duration-300 select-none">
          {equipment.image}
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-brand-card/60 to-transparent" />
        <div className="absolute top-3 right-3">
          {equipment.isAvailable ? (
            <span className="badge-available">● Müsait</span>
          ) : (
            <span className="badge-unavailable">● Kiralandı</span>
          )}
        </div>
        <div className="absolute top-3 left-3">
          <span className="text-xs bg-white/10 text-gray-300 px-2 py-1 rounded-full border border-white/10">
            {equipment.category}
          </span>
        </div>
      </div>

      {/* İçerik */}
      <div className="p-4">
        <h3 className="font-bold text-white text-lg mb-1 truncate">{equipment.name}</h3>
        <p className="text-gray-400 text-sm line-clamp-2 mb-4 leading-relaxed">
          {equipment.description}
        </p>

        {/* Fiyat bilgisi */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <span className="text-2xl font-black text-cyan-400">{equipment.dailyRate}</span>
            <span className="text-gray-400 text-sm ml-1">XLM/gün</span>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-500">Depozito</p>
            <p className="text-sm font-semibold text-gray-300">{equipment.deposit} XLM</p>
          </div>
        </div>

        {/* Kiralama butonu */}
        <button
          onClick={() => onRent(equipment)}
          disabled={!equipment.isAvailable}
          className={`w-full py-2.5 rounded-lg font-semibold text-sm transition-all ${
            equipment.isAvailable
              ? 'btn-primary'
              : 'bg-gray-800 text-gray-500 cursor-not-allowed border border-gray-700'
          }`}
        >
          {!equipment.isAvailable
            ? 'Şu An Kirada'
            : address
            ? 'Kirala'
            : 'Cüzdan Bağla & Kirala'}
        </button>
      </div>
    </div>
  );
}
