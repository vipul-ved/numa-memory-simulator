import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { BarChart3 } from "lucide-react";
import type { SimStats } from "./LiveStats";

export const Analysis = ({ stats }: { stats: SimStats }) => {
  const lineData = stats.history.map((h) => ({ name: h.i, latency: h.latency }));
  const barData = [
    { name: "Local", value: stats.local, fill: "hsl(var(--local))" },
    { name: "Remote", value: stats.remote, fill: "hsl(var(--remote))" },
  ];

  return (
    <section id="analysis" className="py-20">
      <div className="container">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass mb-4">
            <BarChart3 className="w-3.5 h-3.5 text-primary" />
            <span className="text-xs uppercase tracking-wider text-muted-foreground">Analysis</span>
          </div>
          <h2 className="font-display text-4xl md:text-5xl font-bold mb-4">
            Real-time <span className="text-gradient">performance graphs</span>
          </h2>
          <p className="text-muted-foreground">
            Charts update live as the simulator generates memory accesses.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="glass-strong rounded-2xl p-6">
            <h3 className="font-display font-semibold mb-1">Latency over time</h3>
            <p className="text-xs text-muted-foreground mb-4">Per-request latency (ns)</p>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={lineData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="3 3" opacity={0.3} />
                  <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={11} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      background: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: 12,
                      fontSize: 12,
                    }}
                  />
                  <Line type="monotone" dataKey="latency" stroke="hsl(var(--primary))" strokeWidth={2.5}
                    dot={{ r: 3, fill: "hsl(var(--primary))" }} activeDot={{ r: 5 }} isAnimationActive={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="glass-strong rounded-2xl p-6">
            <h3 className="font-display font-semibold mb-1">Local vs Remote</h3>
            <p className="text-xs text-muted-foreground mb-4">Cumulative access count</p>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="3 3" opacity={0.3} />
                  <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      background: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: 12,
                      fontSize: 12,
                    }}
                    cursor={{ fill: "hsl(var(--muted) / 0.3)" }}
                  />
                  <Bar dataKey="value" radius={[8, 8, 0, 0]} isAnimationActive={false} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
