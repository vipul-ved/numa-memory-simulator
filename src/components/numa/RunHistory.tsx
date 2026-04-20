import { useEffect, useState } from "react";
import { History, Save, RefreshCw, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import type { SimStats } from "./LiveStats";

interface RunRow {
  id: string;
  node_count: number;
  total_accesses: number;
  local_accesses: number;
  remote_accesses: number;
  locality_pct: number;
  avg_latency: number;
  created_at: string;
}

interface RunHistoryProps {
  stats: SimStats;
  nodeCount: number;
}

const formatDate = (s: string) => {
  const d = new Date(s);
  return d.toLocaleString(undefined, {
    month: "short", day: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
};

export const RunHistory = ({ stats, nodeCount }: RunHistoryProps) => {
  const [rows, setRows] = useState<RunRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("simulation_runs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(20);
    if (error) {
      toast.error("Failed to load history");
      console.error(error);
    } else {
      setRows((data ?? []) as RunRow[]);
    }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const save = async () => {
    if (stats.total === 0) {
      toast.error("Run the simulator first to save a result.");
      return;
    }
    setSaving(true);
    const localityPct = (stats.local / stats.total) * 100;
    const { error } = await supabase.from("simulation_runs").insert({
      node_count: nodeCount,
      total_accesses: stats.total,
      local_accesses: stats.local,
      remote_accesses: stats.remote,
      locality_pct: Number(localityPct.toFixed(2)),
      avg_latency: Number(stats.avgLatency.toFixed(2)),
    });
    if (error) {
      toast.error("Could not save run");
      console.error(error);
    } else {
      toast.success("Run saved!");
      await load();
    }
    setSaving(false);
  };

  return (
    <section className="py-12">
      <div className="container">
        <div className="glass-strong rounded-2xl p-6 md:p-8 relative overflow-hidden">
          <div className="absolute -bottom-24 -left-24 w-64 h-64 rounded-full bg-gradient-to-br from-primary/20 to-accent/10 blur-3xl pointer-events-none" />

          <div className="relative">
            <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass mb-3">
                  <History className="w-3.5 h-3.5 text-primary" />
                  <span className="text-xs uppercase tracking-wider text-muted-foreground">History</span>
                </div>
                <h3 className="font-display text-2xl md:text-3xl font-bold">
                  Past <span className="text-gradient">simulation runs</span>
                </h3>
                <p className="text-sm text-muted-foreground mt-2">
                  Save the current run to compare it against previous experiments.
                </p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={load} disabled={loading} className="gap-2">
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
                  Refresh
                </Button>
                <Button variant="hero" size="sm" onClick={save} disabled={saving || stats.total === 0} className="gap-2">
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  Save current run
                </Button>
              </div>
            </div>

            {rows.length === 0 && !loading ? (
              <div className="rounded-xl border border-dashed border-border/60 p-8 text-center text-sm text-muted-foreground">
                No runs saved yet. Run the simulator and click <span className="text-foreground font-medium">Save current run</span>.
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-border/50">
                <table className="w-full text-sm">
                  <thead className="bg-secondary/40 text-xs uppercase tracking-wider text-muted-foreground">
                    <tr>
                      <th className="text-left px-4 py-3 font-medium">When</th>
                      <th className="text-left px-4 py-3 font-medium">Nodes</th>
                      <th className="text-right px-4 py-3 font-medium">Total</th>
                      <th className="text-right px-4 py-3 font-medium">Local</th>
                      <th className="text-right px-4 py-3 font-medium">Remote</th>
                      <th className="text-right px-4 py-3 font-medium">Locality</th>
                      <th className="text-right px-4 py-3 font-medium">Avg latency</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r) => (
                      <tr key={r.id} className="border-t border-border/50 hover:bg-secondary/30 transition-colors">
                        <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">{formatDate(r.created_at)}</td>
                        <td className="px-4 py-3 font-mono">{r.node_count}</td>
                        <td className="px-4 py-3 text-right font-mono">{r.total_accesses}</td>
                        <td className="px-4 py-3 text-right font-mono text-local">{r.local_accesses}</td>
                        <td className="px-4 py-3 text-right font-mono text-remote">{r.remote_accesses}</td>
                        <td className="px-4 py-3 text-right">
                          <span className="inline-flex items-center gap-2">
                            <span className="w-16 h-1.5 rounded-full bg-secondary overflow-hidden hidden sm:inline-block">
                              <span className="block h-full bg-gradient-to-r from-local to-primary" style={{ width: `${r.locality_pct}%` }} />
                            </span>
                            <span className="font-mono">{Number(r.locality_pct).toFixed(0)}%</span>
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right font-mono">{Number(r.avg_latency).toFixed(0)} ns</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
