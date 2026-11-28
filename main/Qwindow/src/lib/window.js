// src/lib/window.js
// Read-only helpers for the Qwindow status page. No wallet needed.
import { fetchEvmWindow } from '@qorechain/sdk';

export const REST = import.meta.env.VITE_QORE_REST || 'https://api-testnet.qore.host';

export const UQOR_PER_QOR = 1_000_000;
export const FALLBACK_BLOCK_SECONDS = 1.43; // measured on testnet, 2026-11-28
export const MAX_WINDOW_BLOCKS = 17280;     // MAX_EVM_WINDOW_BLOCKS
export const MAX_WINDOW_TXS = 1000;         // MAX_EVM_WINDOW_TXS

export function getWindow(address) {
  return fetchEvmWindow({ rest: REST, address });
}

async function getBlock(height) {
  const path = height
    ? `/cosmos/base/tendermint/v1beta1/blocks/${height}`
    : '/cosmos/base/tendermint/v1beta1/blocks/latest';
  const res = await fetch(`${REST}${path}`);
  if (!res.ok) throw new Error(`Block request failed (${res.status})`);
  const json = await res.json();
  return {
    height: Number(json.block.header.height),
    time: new Date(json.block.header.time).getTime(),
  };
}

// Average seconds per block over the last `span` blocks.
export async function measureBlockSeconds(span = 100) {
  try {
    const latest = await getBlock();
    const earlier = await getBlock(latest.height - span);
    const seconds = (latest.time - earlier.time) / 1000 / span;
    if (seconds > 0.1 && seconds < 30) {
      return { seconds, height: latest.height, measured: true };
    }
  } catch {
    // fall through to the fallback
  }
  return { seconds: FALLBACK_BLOCK_SECONDS, height: null, measured: false };
}

export function uqorToQor(uqor) {
  const n = Number(uqor) / UQOR_PER_QOR;
  return n.toLocaleString(undefined, { maximumFractionDigits: 6 });
}

export function formatDuration(totalSeconds) {
  const s = Math.max(0, Math.round(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${sec}s`;
  return `${sec}s`;
}

export function blocksFor(seconds, blockSeconds) {
  return Math.min(MAX_WINDOW_BLOCKS, Math.max(1, Math.round(seconds / blockSeconds)));
}

// none | live | expired | exhausted
export function windowState(w) {
  if (!w || !w.found) return 'none';
  if (w.live) return 'live';
  if (w.remainingBlocks === 0n) return 'expired';
  return 'exhausted';
}

export const PRESETS = [
  { id: 'quick', label: 'Quick test', seconds: 15 * 60, maxTxs: 5, maxQor: 10 },
  { id: 'hour', label: 'One hour', seconds: 60 * 60, maxTxs: 20, maxQor: 100 },
  { id: 'session', label: 'Six hours', seconds: 6 * 60 * 60, maxTxs: 100, maxQor: 500 },
];