// open-window.js
import { 
  createClient, 
  deriveNativeAccount, 
  derivePqcCanonical, 
  directSignerFromPrivateKey,
  openEvmWindowMsg,
  fetchEvmWindow
} from '@qorechain/sdk';
import * as dotenv from 'dotenv';
dotenv.config();

const REST = "https://api-testnet.qore.host";

async function main() {
  const client = createClient({ 
    endpoints: {
      rest: REST,
      rpc: "https://rpc-testnet.qore.host:443",
      evmRpc: "https://evm-testnet.qore.host"
    }
  }); 

  const mnemonic = process.env.MNEMONIC;
  const account = await deriveNativeAccount(mnemonic);
  const pqcKeypair = derivePqcCanonical(account.address, mnemonic);

  // Create the hybrid signing client
  const signer = await directSignerFromPrivateKey(account.privateKey, 'qor');
  const tx = await client.connectTx(signer, { pqcKeypair });

  // Preset: 720 blocks (confirm block time on the explorer), 20 max txs,
  // 100 QOR cap. maxValue is in uqor and includes fees (1 QOR = 1,000,000 uqor).
  console.log("Building EVM authorization window message...");
  const msg = openEvmWindowMsg({
    sender: account.address,
    blocks: 2500,
    maxTxs: 20,
    maxValue: "100000000",
  });

  console.log("Broadcasting hybrid-signed window opening transaction...");
  try {
    // The tx client applies the hybrid signature (classical + ML-DSA-87)
    const res = await tx.signAndBroadcast([msg], 'auto');

    console.log("✅ EVM Window Opened Successfully!");
    console.log(res); // shows which field holds the hash
  } catch (error) {
    console.error("❌ Failed to open window:");
    console.error(error);
    return;
  }

  // Read back what the chain actually stored
  const w = await fetchEvmWindow({ rest: REST, address: account.address });
  console.log("Window on chain:", w);
}

main().catch(console.error);