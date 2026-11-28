// register.js
import { 
  createClient, 
  deriveNativeAccount, 
  derivePqcCanonical, 
  directSignerFromPrivateKey, 
  ensurePqcRegistered 
} from '@qorechain/sdk';
import * as dotenv from 'dotenv';
dotenv.config();

async function main() {
  // Explicitly define the testnet endpoints.
  // Using the HTTPS URL is critical for the RPC connection.
  const client = createClient({ 
    endpoints: {
      rest: "https://api-testnet.qore.host",
      rpc: "https://rpc-testnet.qore.host:443", 
      evmRpc: "https://evm-testnet.qore.host"
    }
  }); 
  
  const mnemonic = process.env.MNEMONIC;
  const account = await deriveNativeAccount(mnemonic);
  console.log(`Native Address: ${account.address}`);

  const pqcKeypair = derivePqcCanonical(account.address, mnemonic);
  const publicKeyHex = Buffer.from(pqcKeypair.publicKey).toString('hex');
  console.log(`PQ Public Key: ${publicKeyHex.substring(0, 30)}...`);

  const signer = await directSignerFromPrivateKey(account.privateKey, 'qor');
  const tx = await client.connectTx(signer, { pqcKeypair });

  console.log("Registering Post-Quantum key...");
  try {
    const res = await ensurePqcRegistered(tx, {
      pqcKeypair,
      rest: client.network.endpoints.rest,
    });
    
    console.log("✅ Registration Successful!");
    console.log(res);
    console.log(`Transaction Hash: ${res.transactionHash}`);
  } catch (error) {
    console.error("❌ Registration failed:");
    console.error(error);
  }
}

main().catch(console.error);