export interface Equipment {
  id: number;
  owner: string;
  name: string;
  description: string;
  dailyRate: number;
  deposit: number;
  isAvailable: boolean;
  category: string;
  image: string;
}

export interface Rental {
  id: number;
  renter: string;
  equipmentId: number;
  startLedger: number;
  endLedger: number;
  days: number;
  totalPaid: number;
  depositPaid: number;
  status: 'Active' | 'ReturnRequested' | 'Completed';
  equipmentName?: string;
  equipmentImage?: string;
}

export type Category =
  | 'Tümü'
  | 'Bilgisayar'
  | 'Elektronik'
  | 'Laboratuvar'
  | 'Fotoğraf'
  | 'Oyun'
  | 'Ağ';
