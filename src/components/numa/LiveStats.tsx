import { useEffect, useState } from "react";
import { Activity, ArrowDownRight, ArrowUpRight, Timer } from "lucide-react";

export type SimStats = {
  total: number;
  local: number;
  remote: number;
  avgLatency: number;
  history: { i: number; latency: number; local: boolean }[];
};

const useCount = (target: number) => {
  const [v, setV] = useState(0);
  useEffect(() => {
    const start = v;
    const diff = target - start;
    if (diff === 0) return;
    const dur = 400;
    const t0 = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / dur);
      setV(start + diff * p);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target]);
  return v;
};

export const LiveStats = ({ stats }: { stats: SimStats }) => {
  const total = useCount(stats.total);
  const local = useCount(stats.local);
  const remote = useCount(stats.remote);
  const lat = useCount(stats.avgLatency);

  const localPct = stats.total ? (stats.local / stats.total) * 100 : 0;

  return (
    <div className="glass rounded-2xl p-5 space-y-4">
      <div className="flex items-center gap-2 text-sm font-display font-semibold">
        <Activity className="w-4 h-4 text-primary" />
        Live Stats
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Stat label="Total" value={Math.round(total).toString()} />
        <Stat label="Avg Latency" value={`${lat.toFixed(0)} ns`} icon={<Timer className="w-3 h-3" />} />
        <Stat
          label="Local"
          value={Math.round(local).toString()}
          accent="text-local"
          icon={<ArrowDownRight className="w-3 h-3 text-local" />}
        />
        <Stat
          label="Remote"
          value={Math.round(remote).toString()}
          accent="text-remote"
          icon={<ArrowUpRight className="w-3 h-3 text-remote" />}
        />
      </div>

      {/* locality bar */}
      <div className="space-y-1.5">
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>Locality</span>
          <span className="font-mono">{localPct.toFixed(0)}%</span>
        </div>
        <div className="h-2 rounded-full bg-secondary overflow-hidden flex">
          <div className="h-full bg-local transition-all duration-500" style={{ width: `${localPct}%` }} />
          <div className="h-full bg-remote transition-all duration-500" style={{ width: `${100 - localPct}%` }} />
        </div>
      </div>
    </div>
  );
};

const Stat = ({ label, value, accent, icon }: { label: string; value: string; accent?: string; icon?: React.ReactNode }) => (
  <div className="rounded-xl bg-secondary/40 p-3">
    <div className="text-[11px] uppercase tracking-wider text-muted-foreground flex items-center gap-1">
      {icon}{label}
    </div>
    <div className={`font-display text-xl font-bold mt-1 ${accent || ""}`}>{value}</div>
  </div>
);
