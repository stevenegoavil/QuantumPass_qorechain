import { deriveNativeAccount, fetchEvmWindow } from '@qorechain/sdk';
import * as dotenv from 'dotenv';
dotenv.config();

const account = await deriveNativeAccount(process.env.MNEMONIC);
const w = await fetchEvmWindow({ rest: "https://api-testnet.qore.host", address: account.address });
console.log(new Date().toISOString(), w.live, w.remainingBlocks, w.remainingTxs, w.remainingValue);