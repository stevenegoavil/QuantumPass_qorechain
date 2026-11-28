// src/pages/WindowPage.jsx
import { useState, useEffect, useCallback } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  getWindow,
  measureBlockSeconds,
  uqorToQor,
  formatDuration,
  blocksFor,
  windowState,
  PRESETS,
  FALLBACK_BLOCK_SECONDS,
} from '@/lib/window';
import { connectQorex } from '@/lib/qorex';

const DEFAULT_ADDRESS = import.meta.env.VITE_DEFAULT_ADDRESS || '';
const REFRESH_MS = 5000;

const STATE_LABEL = {
  none: { text: 'No window', variant: 'outline' },
  live: { text: 'Live', variant: 'default' },
  expired: { text: 'Expired', variant: 'destructive' },
  exhausted: { text: 'Used up', variant: 'destructive' },
};

function Bar({ label, used, max, right }) {
  const pct = max > 0 ? Math.min(100, (used / max) * 100) : 0;
  return (
    <div className="mb-4">
      <div className="flex justify-between text-xs mb-1">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-mono">{right}</span>
      </div>
      <div className="h-2 bg-muted overflow-hidden">
        <div className="h-full bg-foreground/70" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function Row({ label, value, mono = false }) {
  return (
    <div className="flex justify-between items-start gap-4 py-2 border-b last:border-b-0">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className={`text-xs text-right break-all max-w-[60%] ${mono ? 'font-mono' : ''}`}>
        {value}
      </span>
    </div>
  );
}

function WindowCard({ w, blockSeconds }) {
  const state = windowState(w);
  const label = STATE_LABEL[state];

  if (state === 'none') {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>EVM authorization window</CardTitle>
            <Badge variant={label.variant}>{label.text}</Badge>
          </div>
          <CardDescription>
            This account has no stored window. Open one in QoreX to let it send EVM transactions.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const maxTxs = Number(w.maxTxs);
  const usedTxs = Number(w.usedTxs);
  const maxValue = Number(w.maxValue);
  const usedValue = Number(w.usedValue);
  const totalBlocks = Number(w.expiryHeight - w.openedHeight);
  const leftBlocks = Number(w.remainingBlocks);
  const timeLeft = leftBlocks * blockSeconds;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>EVM authorization window</CardTitle>
          <Badge variant={label.variant}>{label.text}</Badge>
        </div>
        <CardDescription>
          {state === 'live'
            ? `About ${formatDuration(timeLeft)} left at ${blockSeconds.toFixed(2)} s per block.`
            : 'This window can no longer admit transactions.'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Bar
          label="Blocks used"
          used={totalBlocks - leftBlocks}
          max={totalBlocks}
          right={`${leftBlocks.toLocaleString()} of ${totalBlocks.toLocaleString()} left`}
        />
        <Bar
          label="Transactions used"
          used={usedTxs}
          max={maxTxs}
          right={`${usedTxs} of ${maxTxs}`}
        />
        <Bar
          label="Value cap used (includes fees)"
          used={usedValue}
          max={maxValue}
          right={`${uqorToQor(w.usedValue)} of ${uqorToQor(w.maxValue)} QOR`}
        />
        <div className="mt-2">
          <Row label="Opened at height" value={w.openedHeight.toString()} mono />
          <Row label="Expires at height" value={w.expiryHeight.toString()} mono />
          <Row label="Native transfers only" value={w.nativeOnly ? 'Yes' : 'No'} />
          <Row
            label="Allowed targets"
            value={w.allowedTargets.length ? w.allowedTargets.join(', ') : 'Any'}
            mono
          />
        </div>
      </CardContent>
    </Card>
  );
}

function Presets({ blockSeconds }) {
  return (
    <Card className="mt-6">
      <CardHeader>
        <CardTitle>Presets</CardTitle>
        <CardDescription>
          Open the window in QoreX (EVM access window) with these values. This page tracks it
          live once it is open.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {PRESETS.map((p) => {
          const blocks = blocksFor(p.seconds, blockSeconds);
          return (
            <div key={p.id} className="py-2.5 border-b last:border-b-0">
              <p className="text-sm font-medium">{p.label}</p>
              <p className="text-xs text-muted-foreground font-mono">
                {blocks.toLocaleString()} blocks · {p.maxTxs} txs · {p.maxQor} QOR cap
              </p>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}

export default function WindowPage() {
  const [address, setAddress] = useState(
    () => localStorage.getItem('qwindow.address') || DEFAULT_ADDRESS
  );
  const [input, setInput] = useState(address);
  const [windowData, setWindowData] = useState(null);
  const [block, setBlock] = useState({ seconds: FALLBACK_BLOCK_SECONDS, measured: false });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [wallet, setWallet] = useState(null);

  const load = useCallback(async () => {
    if (!address || !address.startsWith('qor1')) return;
    try {
      setError(null);
      setWindowData(await getWindow(address));
    } catch (err) {
      setError(err.message || String(err));
    } finally {
      setLoading(false);
    }
  }, [address]);

  useEffect(() => {
    measureBlockSeconds().then(setBlock);
  }, []);

  useEffect(() => {
    if (!address) return undefined;
    setLoading(true);
    load();
    const id = setInterval(load, REFRESH_MS);
    return () => clearInterval(id);
  }, [address, load]);

  const submit = (e) => {
    e.preventDefault();
    const next = input.trim();
    if (!next) return;
    localStorage.setItem('qwindow.address', next);
    setAddress(next);
  };

  const connect = async () => {
    try {
      setError(null);
      const a = await connectQorex();
      setWallet(a);
      setInput(a);
      setAddress(a);
      localStorage.setItem('qwindow.address', a);
    } catch (e) {
      setError(e.message || String(e));
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-6 py-12">
      <header className="mb-6">
        <h1 className="text-3xl font-serif text-foreground">Qwindow</h1>
        <p className="text-xs uppercase tracking-wide text-muted-foreground -mt-1 mb-3">
          EVM window manager · QoreChain testnet
        </p>
        <p className="text-sm leading-relaxed">
          QoreChain's EVM lane only admits transactions from an account with a registered
          ML-DSA-87 key and an open authorization window. See what is left in yours.
        </p>
      </header>

      <form onSubmit={submit} className="mb-6 flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="qor1... address"
          className="flex-1 text-sm px-3 py-2 border font-mono bg-background"
        />
        <Button type="submit" variant="outline">
          Load
        </Button>
        <Button type="button" variant="outline" onClick={connect}>
          {wallet ? 'Connected' : 'Connect QoreX'}
        </Button>
      </form>

      {error && (
        <Card className="mb-6">
          <CardContent>
            <p className="text-xs text-destructive">{error}</p>
          </CardContent>
        </Card>
      )}

      {loading && !windowData && (
        <p className="text-sm text-muted-foreground">Loading live data...</p>
      )}

      {windowData && <WindowCard w={windowData} blockSeconds={block.seconds} />}

      <Presets blockSeconds={block.seconds} />

      <footer className="mt-12 pt-6 border-t text-xs text-muted-foreground">
        Block time {block.seconds.toFixed(2)} s ({block.measured ? 'measured live' : 'fallback value'}).
        Refreshes every {REFRESH_MS / 1000} s.
      </footer>
    </div>
  );
}