# QuantumPass_qorechain

A window manager and escrow demo for QoreChain's EVM lane, making post-quantum authorization windows easy to use and test.

Built for Build Before Q-Day: The QoreChain Developer Fest (4 Nov – 2 Dec 2026) Category: Quantum Pass

## Status

Prototype. Items marked TODO are not built yet. Remove this section and every TODO before the deadline (2 Dec 2026, 23:59 UTC).

## What it does

QoreChain's EVM lane accepts a transaction only from an account that has a registered ML-DSA-87 key and an open EVM authorization window. This project has two parts:

1. **Window manager (In Progress):** Registers a key, opens an authorization window from presets (duration, transaction count, value cap), and shows how much of the window is left.
2. **Escrow contract (TODO):** A Solidity escrow whose deposits draw down the window and whose release requires a post-quantum signature.

## How it's made

- **Scripts / helpers:** Node.js (using `@qorechain/sdk` and `dotenv`)
- **Contracts:** Solidity, tested with Foundry (TODO)
- **Front end:** [FRAMEWORK] (TODO)
- **Chain tooling:** `@qorechain/sdk`, QoreChain Native REST/RPC endpoints

## Post-quantum features used

| Feature | Used? | Where |
| :--- | :--- | :--- |
| ML-DSA-87 key registration | **Yes** | `prototype/register.js` |
| EVM authorization window | **Yes** | `prototype/open.window.js` |
| 0x0A02 key-status precompile | TODO | |
| 0x0A01 ML-DSA-87 verify precompile | TODO | |

## Network

- **Chain ID:** qorechain-diana
- **EVM chain ID:** 9800
- **RPC:** https://rpc-testnet.qore.host
- **API:** https://api-testnet.qore.host
- **EVM:** https://evm-testnet.qore.host

### Testnet addresses

| What | Address |
| :--- | :--- |
| Deployer / project account | `qor1d9pjfhw9tgwe9y7fn9qkz9gv55nqd33txpyg2s` |
| Escrow contract | 0x... TODO |
| Example hybrid-signed transaction | `40737AEF57B23D2C942EE94FF500C082F4AC12014B37BB3BCA34BAD65D461A6C` |

## Getting started

```bash
git clone https://github.com/stevenegoavil/QuantumPass_qorechain.git
cd QuantumPass_qorechain/prototype
npm install
```

## Environment Setup

Create a .env file in the prototype folder with your wallet's mnemonic

MNEMONIC="your twelve or twenty-four word seed phrase here"

## Running the Scripts

Register the ML-DSA-87 Key (idempotent, safe to run multiple times):

```bash
node register.js
```
## Running the Scripts

Register the ML-DSA-87 Key (idempotent, safe to run multiple times):

```bash
node register.js
(TODO: Add instructions for npm run dev for the front end and forge test for contracts once built.)
```

## Project structure
```bash
QuantumPass_qorechain/
├── prototype/
│   ├── register.js       # Native key registration script
│   ├── package.json      # Node dependencies
│   └── .env              # Local secrets (gitignored)
└── README.md
```
(TODO: Update this tree as the front end and contracts are added.)

## Demo

Video (up to 3 minutes): TODO

## Credits

Front-end template: [NAME / SOURCE] (reused from an earlier personal project, adapted here)
QoreChain developer tools: @qorechain/sdk
Other open-source libraries: dotenv

## AI usage
TODO: if entering Best AI-Native Build, add an AI_USAGE.md covering the workflow, the generated work and the human contribution, and tick the AI-native option on the project form.

## License
MIT. See LICENSE. (Note: Add the actual LICENSE file to the repo before submission.)