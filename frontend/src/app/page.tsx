import Link from 'next/link';
import Header from '@/components/Header';

const features = [
  {
    icon: '🔒',
    title: 'Emanet Güvencesi',
    description:
      'Depozito ve kira bedeli akıllı sözleşmede kilitlenir. İade onaylandığında otomatik ödeme yapılır.',
  },
  {
    icon: '⚡',
    title: 'Anında İşlem',
    description:
      'Stellar ağının 3-5 saniyelik kesinleşme süresi sayesinde kiralamalarınız anında aktif olur.',
  },
  {
    icon: '🌐',
    title: 'Şeffaf Kayıt',
    description:
      'Tüm kiralama geçmişi blockchain üzerinde herkese açık ve değiştirilemez şekilde saklanır.',
  },
  {
    icon: '💸',
    title: 'Düşük Ücret',
    description:
      'Stellar ağında işlem ücreti 0.00001 XLM\'den düşük. Aracısız, komisyonsuz kiralama.',
  },
];

const categories = [
  { icon: '💻', label: 'Bilgisayar', count: 4 },
  { icon: '🔌', label: 'Elektronik', count: 5 },
  { icon: '🔬', label: 'Laboratuvar', count: 2 },
  { icon: '📷', label: 'Fotoğraf & Video', count: 3 },
  { icon: '🥽', label: 'Oyun & VR', count: 1 },
  { icon: '📡', label: 'Ağ & Sistem', count: 1 },
];

const steps = [
  {
    step: '01',
    title: 'Cüzdanını Bağla',
    description: 'Freighter cüzdanınla platforma giriş yap. Testnet için ücretsiz XLM alabilirsin.',
  },
  {
    step: '02',
    title: 'Ekipman Seç',
    description:
      'Kategorilere göre filtrele, ekipman detaylarını incele ve kaç gün kiralamak istediğini belirle.',
  },
  {
    step: '03',
    title: 'Onayla ve Kirala',
    description:
      'İşlemi imzala. Kira bedeli + depozito akıllı sözleşmede kilitlenir. Ekipman sana teslim edilir.',
  },
  {
    step: '04',
    title: 'İade Et & Depozitoyu Al',
    description:
      'Ekipmanı iade edince sahip onaylar ve depoziton otomatik olarak cüzdanına geri döner.',
  },
];

const stats = [
  { value: '12+', label: 'Ekipman' },
  { value: '150+', label: 'Tamamlanan Kiralama' },
  { value: '0.00001', label: 'XLM İşlem Ücreti' },
  { value: '100%', label: 'Şeffaf & Merkeziyetsiz' },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-brand-dark bg-grid">
      <Header />

      {/* Hero */}
      <section className="relative overflow-hidden py-24 lg:py-32">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-20 left-1/4 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-1/4 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative text-center">
          <div className="inline-flex items-center gap-2 bg-cyan-400/10 border border-cyan-400/20 rounded-full px-4 py-2 text-sm text-cyan-400 mb-8">
            <span className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse" />
            Stellar Testnet&apos;te Canlı
          </div>

          <h1 className="text-5xl lg:text-7xl font-black mb-6 leading-tight">
            <span className="text-white">Öğrenciler İçin</span>
            <br />
            <span className="gradient-text">Merkeziyetsiz</span>
            <br />
            <span className="text-white">Teknoloji Kiralama</span>
          </h1>

          <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            Laptop, Arduino, 3D yazıcı, drone ve daha fazlasını Stellar blockchain güvencesiyle
            kirala. Aracısız, şeffaf, güvenli.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/equipment" className="btn-primary text-base px-8 py-3">
              Ekipmanları Keşfet →
            </Link>
            <a
              href="https://developers.stellar.org/docs"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary text-base px-8 py-3"
            >
              Nasıl Çalışır?
            </a>
          </div>

          {/* Floating emojis */}
          <div className="mt-16 relative h-24 hidden lg:block select-none pointer-events-none">
            {['💻', '🔌', '📷', '🥽', '🚁', '⚡'].map((emoji, i) => (
              <span
                key={i}
                className="absolute text-4xl animate-float"
                style={{
                  left: `${10 + i * 15}%`,
                  animationDelay: `${i * 0.8}s`,
                  animationDuration: `${5 + i * 0.5}s`,
                }}
              >
                {emoji}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* İstatistikler */}
      <section className="border-y border-brand-border bg-brand-card/50 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-3xl font-black gradient-text">{stat.value}</div>
                <div className="text-gray-400 text-sm mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Nasıl Çalışır */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <h2 className="text-3xl lg:text-4xl font-black text-white mb-4">Nasıl Çalışır?</h2>
          <p className="text-gray-400 text-lg max-w-xl mx-auto">
            4 adımda güvenli kiralama. Tüm süreç blockchain üzerinde otomatik yönetilir.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((item) => (
            <div key={item.step} className="card p-6 relative">
              <div className="text-5xl font-black text-cyan-400/20 absolute top-4 right-4">
                {item.step}
              </div>
              <div className="text-xs font-bold text-cyan-400 mb-2">ADIM {item.step}</div>
              <h3 className="font-bold text-white text-lg mb-2">{item.title}</h3>
              <p className="text-gray-400 text-sm leading-relaxed">{item.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Kategoriler */}
      <section className="py-16 bg-brand-card/30 border-y border-brand-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-black text-white mb-3">Kategoriler</h2>
            <p className="text-gray-400">İhtiyacın olan ekipmanı hızlıca bul</p>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-6 gap-4">
            {categories.map((cat) => (
              <Link
                key={cat.label}
                href={`/equipment?category=${encodeURIComponent(cat.label)}`}
                className="card p-4 text-center hover:border-cyan-400/40 group"
              >
                <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">
                  {cat.icon}
                </div>
                <div className="text-xs font-semibold text-gray-300 group-hover:text-cyan-400 transition-colors">
                  {cat.label}
                </div>
                <div className="text-xs text-gray-600 mt-0.5">{cat.count} ürün</div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Özellikler */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <h2 className="text-3xl lg:text-4xl font-black text-white mb-4">
            Neden TechLend?
          </h2>
          <p className="text-gray-400 text-lg max-w-xl mx-auto">
            Stellar blockchain&apos;in gücüyle desteklenen güvenli ve şeffaf kiralama platformu.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feat) => (
            <div key={feat.title} className="card p-6 glow-border">
              <div className="text-4xl mb-4">{feat.icon}</div>
              <h3 className="font-bold text-white text-lg mb-2">{feat.title}</h3>
              <p className="text-gray-400 text-sm leading-relaxed">{feat.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 mx-4 sm:mx-8 lg:mx-16 mb-16">
        <div className="card glow-border p-12 text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/5 to-purple-500/5" />
          <div className="relative">
            <h2 className="text-3xl lg:text-4xl font-black text-white mb-4">
              Hemen Başla
            </h2>
            <p className="text-gray-400 text-lg mb-8 max-w-lg mx-auto">
              Freighter cüzdanını bağla, testnet XLM al ve ilk kiralamanı yap.
              Tamamen ücretsiz deneyin.
            </p>
            <Link href="/equipment" className="btn-primary text-lg px-10 py-4">
              Ekipman Kirala →
            </Link>
          </div>
        </div>
      </section>

      {/* Demo Transaction Banner */}
      <section className="border-t border-brand-border bg-brand-card/40 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
            <div className="flex items-center gap-2 flex-shrink-0">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                Canlı Testnet İşlemi
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-gray-400 mb-0.5">
                TechLend demo kiralama işlemi — Stellar Testnet Ledger #2344914
              </p>
              <a
                href="https://stellar.expert/explorer/testnet/tx/838a726bf46788a8053b49e34f9ae1144b93bf00e29a24a4884739d3919adfb0"
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-xs text-cyan-400 hover:text-cyan-300 break-all transition-colors"
              >
                838a726bf46788a8053b49e34f9ae1144b93bf00e29a24a4884739d3919adfb0 ↗
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-brand-border py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-gradient-to-br from-cyan-400 to-purple-600 flex items-center justify-center text-xs font-black text-white">
              T
            </div>
            <span className="font-semibold gradient-text">TechLend</span>
          </div>
          <p className="text-gray-500 text-sm">
            Stellar Soroban akıllı sözleşmeleri ile güçlendirilmiştir
          </p>
          <a
            href="https://stellar.org"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-gray-600 hover:text-cyan-400 transition-colors"
          >
            stellar.org ↗
          </a>
        </div>
      </footer>
    </div>
  );
}
