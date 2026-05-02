import * as StellarSdk from '@stellar/stellar-sdk';

export type Network = 'testnet' | 'mainnet';

export const NETWORK = (process.env.NEXT_PUBLIC_STELLAR_NETWORK || 'testnet') as Network;

export const networkConfig = {
  testnet: {
    horizonUrl: 'https://horizon-testnet.stellar.org',
    rpcUrl: 'https://soroban-testnet.stellar.org',
    networkPassphrase: StellarSdk.Networks.TESTNET,
    friendbotUrl: 'https://friendbot.stellar.org',
  },
  mainnet: {
    horizonUrl: 'https://horizon.stellar.org',
    rpcUrl: process.env.NEXT_PUBLIC_STELLAR_RPC_URL || '',
    networkPassphrase: StellarSdk.Networks.PUBLIC,
    friendbotUrl: null,
  },
}[NETWORK];

export const CONTRACT_ID = process.env.NEXT_PUBLIC_CONTRACT_ID || '';
export const TOKEN_ADDRESS = process.env.NEXT_PUBLIC_TOKEN_ADDRESS || '';

// Projenin Stellar testnet üzerindeki doğrulanabilir demo işlemi
export const DEMO_TX_HASH =
  '838a726bf46788a8053b49e34f9ae1144b93bf00e29a24a4884739d3919adfb0';
export const DEMO_TX_URL =
  `https://stellar.expert/explorer/testnet/tx/${DEMO_TX_HASH}`;

export const xlmToStroops = (xlm: number): string =>
  Math.round(xlm * 10_000_000).toString();

export const stroopsToXlm = (stroops: number | string): number =>
  Number(stroops) / 10_000_000;

export const truncateAddress = (address: string): string =>
  `${address.slice(0, 4)}...${address.slice(-4)}`;

// Demo amaçlı escrow adresi (deploy-testnet.sh ile oluşturulan alıcı)
export const DEMO_ESCROW_ADDRESS =
  'GDBRIHV4RIIVTPWFCVNIW3LX62DKX4SQDV5ZLTSR4FODQPIO23GCHLMA';

export const getRpcServer = () =>
  new StellarSdk.rpc.Server(networkConfig.rpcUrl);

export const getHorizonServer = () =>
  new StellarSdk.Horizon.Server(networkConfig.horizonUrl);

interface PaymentOpts {
  sourceAddress: string;
  destinationAddress: string;
  amountXlm: number;
  memo: string;
  signTransaction: (xdr: string) => Promise<string>;
}

export async function sendPayment(opts: PaymentOpts): Promise<{ hash: string }> {
  const horizon = getHorizonServer();
  const account = await horizon.loadAccount(opts.sourceAddress);

  const tx = new StellarSdk.TransactionBuilder(account, {
    fee: StellarSdk.BASE_FEE,
    networkPassphrase: networkConfig.networkPassphrase,
  })
    .addOperation(
      StellarSdk.Operation.payment({
        destination: opts.destinationAddress,
        asset: StellarSdk.Asset.native(),
        amount: opts.amountXlm.toFixed(7),
      }),
    )
    .addMemo(StellarSdk.Memo.text(opts.memo.slice(0, 28)))
    .setTimeout(30)
    .build();

  const signedXdr = await opts.signTransaction(tx.toXDR());
  const signedTx = StellarSdk.TransactionBuilder.fromXDR(
    signedXdr,
    networkConfig.networkPassphrase,
  );

  const result = await horizon.submitTransaction(signedTx);
  return { hash: result.hash };
}
