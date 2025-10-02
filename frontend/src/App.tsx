import { useEffect, useMemo, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";

type TickerMetrics = { price?: number; chgPct?: number; rsi?: number; dma50Diff?: number };
type IndexSummary = { name?: string; level?: number; chgPct?: number; adv?: number; dec?: number; unch?: number; vix?: number };
type Contributor = { ticker: string; points?: number; chgPct?: number };
type Snapshot = {
  lastUpdated?: string;
  tickers?: string[];
  data?: Record<string, TickerMetrics>;
  index?: IndexSummary;
  gainers?: Contributor[];
  losers?: Contributor[];
  contributors?: Contributor[];
};

type Tile = { ticker: string } & TickerMetrics;

function clsx(...xs: Array<string | false | undefined>) { return xs.filter(Boolean).join(" "); }
function pctStr(v?: number, opts?: { sign?: boolean }) { if (v == null || Number.isNaN(v)) return "—"; const s = Math.sign(v) > 0 && opts?.sign ? "+" : ""; return `${s}${v.toFixed(2)}%`; }
function currencyStr(v?: number) { if (v == null || Number.isNaN(v)) return "—"; return `₹${v.toFixed(2)}`; }
function signalFrom(m: TickerMetrics): string { if (m.rsi == null || m.dma50Diff == null) return "—"; if (m.rsi < 35 && m.dma50Diff > 0) return "Rebound?"; if (m.rsi > 70 && m.dma50Diff < 0) return "Overbought?"; if (m.chgPct != null) return m.chgPct > 0 ? "Up" : "Down"; return "Neutral"; }

function Pill({ label, value }: { label: string; value: string }) {
  return (<div className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2">
    <div className="text-[10px] uppercase tracking-wide text-slate-500">{label}</div>
    <div className="text-sm">{value}</div>
  </div>);
}

function StockCard({ t, subtle = false }: { t: Tile; subtle?: boolean }) {
  const tone = t.chgPct == null ? "secondary" : t.chgPct > 0 ? "default" : "destructive";
  return (<Card className={clsx("rounded-2xl border-slate-800 bg-slate-900", subtle && "opacity-85")}>
    <CardContent className="p-4">
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <div className="text-lg font-medium tracking-tight">{t.ticker}</div>
          <div className="text-xs text-slate-400">NIFTY 50</div>
        </div>
        <Badge variant={tone as any}>{t.chgPct == null ? "—" : `${t.chgPct > 0 ? "+" : ""}${t.chgPct.toFixed(2)}%`}</Badge>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <Pill label="Price" value={currencyStr(t.price)} />
        <Pill label="50DMA Δ" value={pctStr(t.dma50Diff, { sign: true })} />
        <Pill label="RSI(14)" value={t.rsi == null ? "—" : String(t.rsi)} />
        <Pill label="Signal" value={signalFrom(t)} />
      </div>
    </CardContent>
  </Card>);
}

function ListRow({ left, right, tone }: { left: string; right: string; tone?: "up" | "down" }) {
  return (<div className="flex items-center justify-between py-1.5 text-sm">
    <span className="text-slate-200">{left}</span>
    <span className={clsx("tabular-nums", tone === "up" && "text-emerald-400", tone === "down" && "text-rose-400")}>{right}</span>
  </div>);
}

export default function App() {
  const [snap, setSnap] = useState<Snapshot | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [tab, setTab] = useState<"latest" | "older">("latest");

  useEffect(() => {
    const url = import.meta.env.BASE_URL + "data/snapshot.json";
    fetch(url, { cache: "no-store" }).then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); })
      .then(setSnap).catch(e => setErr(e.message));
  }, []);

  const tiles: Tile[] = useMemo(() => {
    const tickers = snap?.tickers ?? ["RELIANCE","TCS","INFY"];
    return tickers.map(ticker => ({ ticker, ...(snap?.data?.[ticker] ?? {}) } as Tile));
  }, [snap]);

  const idx = snap?.index;
  const breadth = (idx?.adv != null && idx?.dec != null) ? `${idx.adv}/${idx.dec}${idx.unch != null ? `/${idx.unch}` : ""}` : "—";
  const gainers = (snap?.gainers ?? []).slice(0,6);
  const losers = (snap?.losers ?? []).slice(0,6);
  const contributors = (snap?.contributors ?? []).slice(0,6);

  const header = (<header className="sticky top-0 z-20 border-b border-slate-800 bg-slate-950/80 backdrop-blur">
    <div className="mx-auto max-w-6xl px-4 py-3 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <h1 className="text-lg sm:text-xl font-semibold tracking-tight">NIFTY Dashboard</h1>
        <Separator orientation="vertical" className="h-6 bg-slate-700" />
        <p className="text-xs sm:text-sm text-slate-400">{err ? `Failed to load: ${err}` : snap?.lastUpdated ? `Last updated: ${snap.lastUpdated}` : "Loading…"}</p>
      </div>
      <Badge variant="secondary" className="text-xs">Preview</Badge>
    </div>
  </header>);

  return (<div className="min-h-dvh bg-slate-950 text-slate-100">
    {header}

    <section className="mx-auto max-w-6xl px-4 pt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <Card className="rounded-2xl border-slate-800 bg-slate-900">
        <CardContent className="p-4 space-y-2">
          <div className="text-xs text-slate-400">Index</div>
          <div className="flex items-end gap-2">
            <div className="text-xl font-semibold">{idx?.name ?? "NIFTY 50"}</div>
            <Badge variant={(idx?.chgPct ?? 0) >= 0 ? "default" : "destructive" as any}>{pctStr(idx?.chgPct, { sign: true })}</Badge>
          </div>
          <div className="text-slate-300 text-sm">{idx?.level != null ? idx.level.toLocaleString() : "—"}</div>
        </CardContent>
      </Card>

      <Card className="rounded-2xl border-slate-800 bg-slate-900">
        <CardContent className="p-4 space-y-2">
          <div className="text-xs text-slate-400">Breadth (Adv/Dec/Unch)</div>
          <div className="text-lg font-medium">{breadth}</div>
          <div className="text-xs text-slate-500">Market internals</div>
        </CardContent>
      </Card>

      <Card className="rounded-2xl border-slate-800 bg-slate-900">
        <CardContent className="p-4 space-y-2">
          <div className="text-xs text-slate-400">VIX</div>
          <div className="text-lg font-medium">{idx?.vix != null ? idx.vix.toFixed(2) : "—"}</div>
          <div className="text-xs text-slate-500">Volatility gauge</div>
        </CardContent>
      </Card>

      <Card className="rounded-2xl border-slate-800 bg-slate-900">
        <CardContent className="p-4 space-y-2">
          <div className="text-xs text-slate-400">Snapshots</div>
          <div className="text-lg font-medium">Latest</div>
          <div className="text-xs text-slate-500">Switch to Older for history</div>
        </CardContent>
      </Card>
    </section>

    <main className="mx-auto max-w-6xl px-4 py-6">
      <Tabs value={tab} onValueChange={(v) => setTab(v as any)} className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="latest">Latest</TabsTrigger>
          <TabsTrigger value="older">Older</TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-4 space-y-4">
          <Card className="rounded-2xl border-slate-800 bg-slate-900">
            <CardContent className="p-4">
              <div className="mb-2 text-sm font-medium text-slate-200">Top Gainers</div>
              {gainers.length ? gainers.map(g => (<ListRow key={g.ticker} left={g.ticker} right={pctStr(g.chgPct, { sign: true })} tone={g.chgPct && g.chgPct > 0 ? "up" : "down"} />)) : <div className="text-sm text-slate-500">—</div>}
            </CardContent>
          </Card>
          <Card className="rounded-2xl border-slate-800 bg-slate-900">
            <CardContent className="p-4">
              <div className="mb-2 text-sm font-medium text-slate-200">Top Losers</div>
              {losers.length ? losers.map(g => (<ListRow key={g.ticker} left={g.ticker} right={pctStr(g.chgPct, { sign: true })} tone={g.chgPct && g.chgPct > 0 ? "up" : "down"} />)) : <div className="text-sm text-slate-500">—</div>}
            </CardContent>
          </Card>
          <Card className="rounded-2xl border-slate-800 bg-slate-900">
            <CardContent className="p-4">
              <div className="mb-2 text-sm font-medium text-slate-200">Top Contributors</div>
              {contributors.length ? contributors.map(c => (<ListRow key={c.ticker} left={c.ticker} right={`${c.points?.toFixed(2) ?? "—"} pts`} tone={(c.points ?? 0) >= 0 ? "up" : "down"} />)) : <div className="text-sm text-slate-500">—</div>}
            </CardContent>
          </Card>
        </div>
        <div className="lg:col-span-8">
          <section className={clsx("grid gap-4","sm:grid-cols-2","xl:grid-cols-3")}>
            {tiles.map(t => (<StockCard key={`${tab}-${t.ticker}`} t={t} subtle={tab === "older"} />))}
          </section>
        </div>
      </div>
    </main>
  </div>);
}
