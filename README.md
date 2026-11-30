# Qwindow

**See, at a glance, what is left in your QoreChain EVM authorization window.**

QoreChain's EVM lane only admits transactions from an account that has a registered ML-DSA-87 key **and** an open authorization window. A window is limited by blocks, transaction count and a value cap (in `uqor`, fees included), and it expires on its own. Qwindow is a one-screen monitor for that window: how many blocks, transactions and QOR remain, and about how much time that is.

Built for the QoreChain *Build Before Q-Day* Developer Fest, **Quantum Pass** category.

Video: https://www.youtube.com/watch?v=HY8gDtjkiBk


## What it does

- Loads any `qor1…` address and reads its EVM window straight from the QoreChain REST API (no backend).
- Shows state (No window / Live / Expired / Used up), blocks used, transactions used, value cap used (fees included), opened and expiry heights, native-only flag and allowed targets.
- Converts remaining blocks to time using block time measured live from the chain (about 1.43 to 1.46 s per block on testnet), not a hard-coded guess.
- Refreshes every 5 s (about 3.4 blocks).
- Presets card with ready-to-use values (block counts computed from the measured block time):

| Preset | Duration | Txs | Value cap |
|---|---|---|---|
| Quick test | 15 min | 5 | 10 QOR |
| One hour | 60 min | 20 | 100 QOR |
| Six hours | 6 h | 100 | 500 QOR |

- Connects the QoreX wallet and loads the active account's window.

## How opening a window works

Opening and closing a window (`MsgOpenEVMWindow`) is a wallet-managed message. QoreX refuses it from any website ("managed by the wallet itself, not by a website"), so Qwindow does not sign it. Windows are opened in QoreX (EVM access window) or with the SDK scripts in [`prototype/`](./prototype), and Qwindow tracks them live. The window belongs to one account address, and QoreX asks for an Ethereum-type (coin 60) account for MetaMask use.

## Status

Working monitor on QoreChain testnet.

Not built: the Solidity escrow. It would hold funds and release only while the sender's window is live, with an optional post-quantum signature check through precompile `0x0A01`. That is the natural next step if the project continues.

## Network

| | |
|---|---|
| Chain id | `qorechain-diana` (testnet) |
| EVM chain id | `9800` |
| REST | https://api-testnet.qore.host |
| RPC | https://rpc-testnet.qore.host |
| EVM RPC | https://evm-testnet.qore.host |

## Testnet addresses and transactions

| What | Value |
|---|---|
| Account used by the scripts | `qor1d9pjfhw9tgwe9y7fn9qkz9gv55nqd33txpyg2s` |
| QoreX account (coin 60) | `qor1pfmkua5hwy90sls47hrtkm0cn5v8p2jnt5qsvq` |
| QoreX ML-DSA-87 key registration tx (`MsgRegisterPQCKeyV2`) | `DD9414F65888B6319AE981225A9FDB2D963602C0205EA41BDA21643E4114C8BA` |
| QoreX window-open tx (`MsgOpenEVMWindow`, opened in the wallet) | `3109623EE66D01513299A58041B713CE302C01F2C663618FADF6280C118AE641` |
| QoreX window | opened at height 10,937,786, expired at 10,938,408 (622 blocks, 5 txs, 10 QOR cap) |

The window-open transactions sent by the scripts from `qor1d9pjfhw9tgwe9y7fn9qkz9gv55nqd33txpyg2s` carry the hybrid secp256k1 + ML-DSA-87 signature layer and emitted `pqc_verify` / `pqc_hybrid_verify` events. They are listed in that account's transaction history on the explorer.

## Getting started

```bash
cd main/Qwindow
npm install
npm run dev
```

Open http://localhost:5173, paste a `qor1…` address and press **Load**, or press **Connect QoreX**.

Optional `.env` in `main/Qwindow`:

```
VITE_QORE_REST=https://api-testnet.qore.host
VITE_DEFAULT_ADDRESS=qor1...
```

### SDK scripts (`prototype/`)

Node scripts that register an ML-DSA-87 key and open or inspect a window with `@qorechain/sdk`:

| Script | Purpose |
|---|---|
| `register.js` | Derives the account and PQC key, registers the key (`ensurePqcRegistered`) |
| `open-window.js` | Opens an EVM window with a hybrid-signed `MsgOpenEVMWindow` |
| `window-status.js` | Prints live state and remaining blocks, txs and value |

They read a `MNEMONIC` from a local `.env` that is **not** committed.

## Stack

React 19, Vite, Tailwind CSS v4, shadcn/ui on Base UI, `@qorechain/sdk` 0.14.0, `@qorechain/qorex-types`.

## Credits

- **QoreChain SDK** (`@qorechain/sdk`) for window reads and, in the scripts, PQC registration and hybrid-signed transactions; `@qorechain/qorex-types` for the QoreX provider.
- **QoreX** wallet for connection.
- Front-end shell (layout, theme, shadcn components) reused from the author's own earlier project, [ETHGlobal2026](https://github.com/stevenegoavil/ETHGlobal2026) (SKNYDipping). All Qwindow logic, pages and chain integration were written for this event.
- Built with assistance from Claude (Anthropic) for guidance and debugging during development. There is no AI at runtime.

## License

MIT, see [LICENSE](./LICENSE).