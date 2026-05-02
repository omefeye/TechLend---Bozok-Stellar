import StellarSdk from '@stellar/stellar-sdk';

const {
  Keypair,
  TransactionBuilder,
  BASE_FEE,
  Networks,
  Operation,
  Asset,
  Memo,
  Horizon,
} = StellarSdk;

const server = new Horizon.Server('https://horizon-testnet.stellar.org');

console.log('🚀 TechLend — Stellar Testnet Demo İşlemi');
console.log('==========================================');

// Gönderici keypair
const sender = Keypair.random();
// Alıcı keypair (TechLend platform adresi simülasyonu)
const receiver = Keypair.random();

console.log(`\n📤 Gönderici : ${sender.publicKey()}`);
console.log(`📥 Alıcı     : ${receiver.publicKey()}`);

// Her iki hesabı Friendbot ile fonla
console.log('\n💰 Friendbot\'tan XLM alınıyor...');
const [fbSender, fbReceiver] = await Promise.all([
  fetch(`https://friendbot.stellar.org?addr=${sender.publicKey()}`),
  fetch(`https://friendbot.stellar.org?addr=${receiver.publicKey()}`),
]);

if (!fbSender.ok || !fbReceiver.ok) {
  throw new Error('Friendbot hatası: ' + (await fbSender.text()));
}
console.log('✅ Her iki hesap fonlandı (10,000 XLM testnet)');

// Hesabı yükle
const account = await server.loadAccount(sender.publicKey());

// TechLend kiralama başlatma işlemini temsil eden transaction
const tx = new TransactionBuilder(account, {
  fee: BASE_FEE,
  networkPassphrase: Networks.TESTNET,
})
  .addOperation(
    Operation.payment({
      destination: receiver.publicKey(),
      asset: Asset.native(),
      amount: '10',  // 10 XLM — simüle kira bedeli
    })
  )
  .addMemo(Memo.text('TechLend:rental_demo'))
  .setTimeout(30)
  .build();

tx.sign(sender);

console.log('\n📡 İşlem Stellar testnet\'e gönderiliyor...');
const result = await server.submitTransaction(tx);

console.log('\n🎉 İşlem Başarılı!');
console.log('==========================================');
console.log(`Transaction Hash : ${result.hash}`);
console.log(`Ledger           : ${result.ledger}`);
console.log(`\n🔗 Stellar Expert:`);
console.log(`   https://stellar.expert/explorer/testnet/tx/${result.hash}`);
console.log(`\n🔍 Gönderici hesabı:`);
console.log(`   https://stellar.expert/explorer/testnet/account/${sender.publicKey()}`);
console.log('==========================================');

// transaction-id.json dosyasına kaydet
import { writeFileSync } from 'fs';
writeFileSync(
  'transaction-id.json',
  JSON.stringify(
    {
      project: 'TechLend',
      network: 'testnet',
      description: 'TechLend demo kiralama işlemi',
      transactionHash: result.hash,
      ledger: result.ledger,
      sender: sender.publicKey(),
      receiver: receiver.publicKey(),
      amount: '10 XLM',
      memo: 'TechLend:rental_demo',
      stellarExpertUrl: `https://stellar.expert/explorer/testnet/tx/${result.hash}`,
      timestamp: new Date().toISOString(),
    },
    null,
    2,
  ),
);

console.log('\n💾 transaction-id.json dosyasına kaydedildi.');
