'use client';
import * as StellarSdk from '@stellar/stellar-sdk';
import { getRpcServer, networkConfig, CONTRACT_ID, TOKEN_ADDRESS, xlmToStroops } from './stellar';

export interface TxOptions {
  sourceAccount: string;
  signTransaction: (xdr: string) => Promise<string>;
}

async function buildAndSubmit(
  opts: TxOptions,
  operation: StellarSdk.xdr.Operation,
): Promise<StellarSdk.xdr.ScVal | undefined> {
  const server = getRpcServer();
  const account = await server.getAccount(opts.sourceAccount);

  const tx = new StellarSdk.TransactionBuilder(account, {
    fee: StellarSdk.BASE_FEE,
    networkPassphrase: networkConfig.networkPassphrase,
  })
    .addOperation(operation)
    .setTimeout(30)
    .build();

  const simResult = await server.simulateTransaction(tx);
  if (StellarSdk.rpc.Api.isSimulationError(simResult)) {
    throw new Error(`Simülasyon hatası: ${simResult.error}`);
  }

  const preparedTx = StellarSdk.rpc.assembleTransaction(tx, simResult).build();
  const signedXdr = await opts.signTransaction(preparedTx.toXDR());
  const signedTx = StellarSdk.TransactionBuilder.fromXDR(
    signedXdr,
    networkConfig.networkPassphrase,
  );

  const sendResult = await server.sendTransaction(signedTx);
  if (sendResult.status === 'ERROR') {
    throw new Error('İşlem gönderilemedi');
  }

  let getResult = await server.getTransaction(sendResult.hash);
  let attempts = 0;
  while (
    getResult.status === StellarSdk.rpc.Api.GetTransactionStatus.NOT_FOUND &&
    attempts < 10
  ) {
    await new Promise((r) => setTimeout(r, 2000));
    getResult = await server.getTransaction(sendResult.hash);
    attempts++;
  }

  if (getResult.status === StellarSdk.rpc.Api.GetTransactionStatus.SUCCESS) {
    return getResult.returnValue;
  }

  throw new Error('İşlem başarısız oldu');
}

export async function addEquipment(
  opts: TxOptions,
  name: string,
  description: string,
  dailyRateXlm: number,
  depositXlm: number,
  category: string,
): Promise<number> {
  const contract = new StellarSdk.Contract(CONTRACT_ID);
  const op = contract.call(
    'add_equipment',
    StellarSdk.Address.fromString(opts.sourceAccount).toScVal(),
    StellarSdk.nativeToScVal(name, { type: 'string' }),
    StellarSdk.nativeToScVal(description, { type: 'string' }),
    StellarSdk.nativeToScVal(BigInt(xlmToStroops(dailyRateXlm)), { type: 'i128' }),
    StellarSdk.nativeToScVal(BigInt(xlmToStroops(depositXlm)), { type: 'i128' }),
    StellarSdk.nativeToScVal(category, { type: 'string' }),
  );

  const returnVal = await buildAndSubmit(opts, op);
  return returnVal ? Number(StellarSdk.scValToNative(returnVal)) : 0;
}

export async function rentEquipment(
  opts: TxOptions,
  equipmentId: number,
  days: number,
): Promise<number> {
  const contract = new StellarSdk.Contract(CONTRACT_ID);
  const op = contract.call(
    'rent_equipment',
    StellarSdk.Address.fromString(opts.sourceAccount).toScVal(),
    StellarSdk.nativeToScVal(BigInt(equipmentId), { type: 'u64' }),
    StellarSdk.nativeToScVal(days, { type: 'u32' }),
    StellarSdk.Address.fromString(TOKEN_ADDRESS).toScVal(),
  );

  const returnVal = await buildAndSubmit(opts, op);
  return returnVal ? Number(StellarSdk.scValToNative(returnVal)) : 0;
}

export async function requestReturn(
  opts: TxOptions,
  rentalId: number,
): Promise<void> {
  const contract = new StellarSdk.Contract(CONTRACT_ID);
  const op = contract.call(
    'request_return',
    StellarSdk.Address.fromString(opts.sourceAccount).toScVal(),
    StellarSdk.nativeToScVal(BigInt(rentalId), { type: 'u64' }),
  );
  await buildAndSubmit(opts, op);
}

export async function approveReturn(
  opts: TxOptions,
  rentalId: number,
): Promise<void> {
  const contract = new StellarSdk.Contract(CONTRACT_ID);
  const op = contract.call(
    'approve_return',
    StellarSdk.Address.fromString(opts.sourceAccount).toScVal(),
    StellarSdk.nativeToScVal(BigInt(rentalId), { type: 'u64' }),
    StellarSdk.Address.fromString(TOKEN_ADDRESS).toScVal(),
  );
  await buildAndSubmit(opts, op);
}
